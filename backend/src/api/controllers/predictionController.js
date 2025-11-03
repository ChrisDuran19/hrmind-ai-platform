import { asyncHandler } from '../middlewares/errorHandler.js';
import { getBurnoutPredictionService } from '../../services/ai/burnoutPredictionService.js';
import { logger } from '../../utils/logger.js';
import prisma from '../../config/database.js';

/**
 * @desc    Predecir riesgo de burnout para un empleado
 * @route   POST /api/predictions/burnout
 * @access  Private
 */
export const predictBurnout = asyncHandler(async (req, res) => {
  const {
    employeeId,
    workload,
    stress,
    workHours,
    satisfaction,
    workLifeBalance,
    managerSupport,
    teamSupport,
    autonomy,
    growth,
    recognition,
    tenure,
    overtime,
    vacationUsed,
    sleepQuality,
    physicalSymptoms
  } = req.body;

  // Obtener servicio de predicción
  const predictionService = await getBurnoutPredictionService();

  // Realizar predicción
  const prediction = await predictionService.predict({
    employeeId,
    workload,
    stress,
    workHours,
    satisfaction,
    workLifeBalance,
    managerSupport,
    teamSupport,
    autonomy,
    growth,
    recognition,
    tenure,
    overtime,
    vacationUsed,
    sleepQuality,
    physicalSymptoms
  });

  // Guardar predicción en la base de datos (opcional)
  try {
    await prisma.burnoutPrediction.create({
      data: {
        employeeId,
        riskLevel: prediction.riskLevel,
        riskIndex: prediction.riskIndex,
        confidence: prediction.confidence,
        burnoutScore: prediction.burnoutScore,
        probabilities: prediction.probabilities,
        recommendations: prediction.recommendations,
        inputData: req.body,
        predictedBy: req.user?.id,
        predictedAt: new Date()
      }
    });
  } catch (dbError) {
    // Si falla guardar en BD, solo logueamos pero devolvemos la predicción
    logger.warn('Failed to save prediction to database', {
      error: dbError.message,
      employeeId
    });
  }

  res.status(200).json({
    success: true,
    data: prediction
  });
});

/**
 * @desc    Predecir burnout para múltiples empleados
 * @route   POST /api/predictions/burnout/batch
 * @access  Private
 */
export const predictBurnoutBatch = asyncHandler(async (req, res) => {
  const { employees } = req.body;

  if (!Array.isArray(employees) || employees.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Se requiere un array de empleados'
    });
  }

  if (employees.length > 100) {
    return res.status(400).json({
      success: false,
      error: 'Máximo 100 empleados por batch'
    });
  }

  const predictionService = await getBurnoutPredictionService();
  const predictions = await predictionService.predictBatch(employees);

  // Guardar predicciones en batch (opcional)
  try {
    const predictionRecords = predictions
      .filter(p => !p.error)
      .map(p => ({
        employeeId: p.employeeId,
        riskLevel: p.riskLevel,
        riskIndex: p.riskIndex,
        confidence: p.confidence,
        burnoutScore: p.burnoutScore,
        probabilities: p.probabilities,
        recommendations: p.recommendations,
        predictedBy: req.user?.id,
        predictedAt: new Date()
      }));

    if (predictionRecords.length > 0) {
      await prisma.burnoutPrediction.createMany({
        data: predictionRecords,
        skipDuplicates: true
      });
    }
  } catch (dbError) {
    logger.warn('Failed to save batch predictions', {
      error: dbError.message
    });
  }

  res.status(200).json({
    success: true,
    data: {
      total: predictions.length,
      successful: predictions.filter(p => !p.error).length,
      failed: predictions.filter(p => p.error).length,
      predictions
    }
  });
});

/**
 * @desc    Obtener historial de predicciones de un empleado
 * @route   GET /api/predictions/burnout/history/:employeeId
 * @access  Private
 */
export const getBurnoutHistory = asyncHandler(async (req, res) => {
  const { employeeId } = req.params;
  const { limit = 10, offset = 0 } = req.query;

  const predictions = await prisma.burnoutPrediction.findMany({
    where: { employeeId },
    orderBy: { predictedAt: 'desc' },
    take: parseInt(limit),
    skip: parseInt(offset),
    select: {
      id: true,
      riskLevel: true,
      riskIndex: true,
      confidence: true,
      burnoutScore: true,
      predictedAt: true
    }
  });

  const total = await prisma.burnoutPrediction.count({
    where: { employeeId }
  });

  res.status(200).json({
    success: true,
    data: {
      predictions,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: total > parseInt(offset) + parseInt(limit)
      }
    }
  });
});

/**
 * @desc    Obtener estadísticas de predicciones
 * @route   GET /api/predictions/burnout/stats
 * @access  Private
 */
export const getBurnoutStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const where = {};
  if (startDate || endDate) {
    where.predictedAt = {};
    if (startDate) where.predictedAt.gte = new Date(startDate);
    if (endDate) where.predictedAt.lte = new Date(endDate);
  }

  // Contar por nivel de riesgo
  const riskDistribution = await prisma.burnoutPrediction.groupBy({
    by: ['riskLevel'],
    where,
    _count: true
  });

  // Score promedio
  const avgScore = await prisma.burnoutPrediction.aggregate({
    where,
    _avg: {
      burnoutScore: true,
      confidence: true
    }
  });

  // Total de predicciones
  const totalPredictions = await prisma.burnoutPrediction.count({ where });

  // Empleados de alto riesgo
  const highRiskEmployees = await prisma.burnoutPrediction.findMany({
    where: {
      ...where,
      riskIndex: { gte: 3 } // Alto o Crítico
    },
    orderBy: { predictedAt: 'desc' },
    take: 10,
    select: {
      employeeId: true,
      riskLevel: true,
      burnoutScore: true,
      predictedAt: true
    }
  });

  res.status(200).json({
    success: true,
    data: {
      totalPredictions,
      riskDistribution: riskDistribution.reduce((acc, item) => {
        acc[item.riskLevel] = item._count;
        return acc;
      }, {}),
      averages: {
        burnoutScore: avgScore._avg.burnoutScore,
        confidence: avgScore._avg.confidence
      },
      highRiskEmployees
    }
  });
});

/**
 * @desc    Obtener información del modelo
 * @route   GET /api/predictions/model/info
 * @access  Private
 */
export const getModelInfo = asyncHandler(async (req, res) => {
  const predictionService = await getBurnoutPredictionService();
  const modelInfo = predictionService.getModelInfo();

  res.status(200).json({
    success: true,
    data: modelInfo
  });
});

/**
 * @desc    Test de salud del servicio de predicción
 * @route   GET /api/predictions/health
 * @access  Private
 */
export const checkPredictionHealth = asyncHandler(async (req, res) => {
  try {
    const predictionService = await getBurnoutPredictionService();
    const modelInfo = predictionService.getModelInfo();

    // Hacer una predicción de prueba
    const testPrediction = await predictionService.predict({
      employeeId: 'test',
      workload: 0.5,
      stress: 0.5,
      workHours: 0.5,
      satisfaction: 0.5,
      workLifeBalance: 0.5,
      managerSupport: 0.5,
      teamSupport: 0.5,
      autonomy: 0.5,
      growth: 0.5,
      recognition: 0.5,
      tenure: 0.5,
      overtime: 0.5,
      vacationUsed: 0.5,
      sleepQuality: 0.5,
      physicalSymptoms: 0.5
    });

    res.status(200).json({
      success: true,
      status: 'healthy',
      model: modelInfo,
      testPrediction: {
        completed: true,
        riskLevel: testPrediction.riskLevel
      }
    });

  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      error: error.message
    });
  }
});