// backend/src/controllers/evaluationController.js
import { asyncHandler } from '../middlewares/errorHandler.js';
import prisma from '../../config/database.js';
import { logger } from '../../utils/logger.js';

/**
 * @desc    Get all evaluations
 * @route   GET /api/evaluations
 * @access  Private
 */
export const getEvaluations = asyncHandler(async (req, res) => {
  try {
    const {
      search,
      status,
      type,
      page = 1,
      limit = 10
    } = req.query;

    const where = {};

    if (status) where.status = status;
    if (type) where.type = type;

    const evaluations = await prisma.evaluation.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true
          }
        },
        company: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    // Filter by search if provided
    let filteredEvaluations = evaluations;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredEvaluations = evaluations.filter(evaluation => 
        evaluation.user.firstName?.toLowerCase().includes(searchLower) ||
        evaluation.user.lastName?.toLowerCase().includes(searchLower) ||
        evaluation.user.email?.toLowerCase().includes(searchLower) ||
        evaluation.type?.toLowerCase().includes(searchLower)
      );
    }

    const total = await prisma.evaluation.count({ where });

    res.status(200).json({
      success: true,
      data: filteredEvaluations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('❌ Error in getEvaluations:', error);
    logger.error('Error fetching evaluations', { 
      error: error.message,
      stack: error.stack 
    });
    
    res.status(500).json({
      success: false,
      error: 'Error al obtener evaluaciones',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @desc    Get evaluation by ID
 * @route   GET /api/evaluations/:id
 * @access  Private
 */
export const getEvaluationById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const evaluation = await prisma.evaluation.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true
        }
      },
      company: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });

  if (!evaluation) {
    return res.status(404).json({ 
      success: false, 
      error: 'Evaluación no encontrada' 
    });
  }

  res.status(200).json({ 
    success: true, 
    data: evaluation 
  });
});

/**
 * @desc    Create new evaluation
 * @route   POST /api/evaluations
 * @access  Private
 */
export const createEvaluation = asyncHandler(async (req, res) => {
  console.log('📥 Request body:', req.body);

  const { userId, companyId, type, dueDate } = req.body;

  // Validaciones
  if (!userId) {
    return res.status(400).json({ 
      success: false, 
      error: 'El ID del usuario es obligatorio' 
    });
  }

  if (!companyId) {
    return res.status(400).json({ 
      success: false, 
      error: 'El ID de la compañía es obligatorio' 
    });
  }

  if (!type) {
    return res.status(400).json({ 
      success: false, 
      error: 'El tipo de evaluación es obligatorio' 
    });
  }

  // Validar que el tipo sea válido
  const validTypes = ['PERSONALITY', 'TECHNICAL', 'CULTURAL_FIT', 'PERFORMANCE'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ 
      success: false, 
      error: 'Tipo de evaluación no válido' 
    });
  }

  try {
    // Verificar que el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'Usuario no encontrado' 
      });
    }

    // Verificar que la compañía existe
    const company = await prisma.company.findUnique({
      where: { id: companyId }
    });

    if (!company) {
      return res.status(404).json({ 
        success: false, 
        error: 'Compañía no encontrada' 
      });
    }

    // Crear la evaluación
    const evaluation = await prisma.evaluation.create({
      data: {
        userId,
        companyId,
        type,
        status: 'PENDING',
        responses: {},
        score: null,
        aiAnalysis: null,
        completedAt: null
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true
          }
        },
        company: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    logger.info('Evaluation created', { 
      evaluationId: evaluation.id,
      userId,
      type 
    });

    res.status(201).json({
      success: true,
      data: evaluation,
      message: 'Evaluación creada exitosamente'
    });

  } catch (error) {
    console.error('❌ Error creating evaluation:', error);
    logger.error('Error creating evaluation', { 
      error: error.message,
      stack: error.stack 
    });

    res.status(500).json({
      success: false,
      error: 'Error al crear la evaluación',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @desc    Update evaluation
 * @route   PUT /api/evaluations/:id
 * @access  Private
 */
export const updateEvaluation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, responses, score, aiAnalysis } = req.body;

  const evaluation = await prisma.evaluation.findUnique({ 
    where: { id } 
  });

  if (!evaluation) {
    return res.status(404).json({ 
      success: false, 
      error: 'Evaluación no encontrada' 
    });
  }

  const updateData = {};
  if (status) updateData.status = status;
  if (responses !== undefined) updateData.responses = responses;
  if (score !== undefined) updateData.score = score;
  if (aiAnalysis !== undefined) updateData.aiAnalysis = aiAnalysis;

  // Si se marca como completada, registrar la fecha
  if (status === 'COMPLETED' && !evaluation.completedAt) {
    updateData.completedAt = new Date();
  }

  const updatedEvaluation = await prisma.evaluation.update({
    where: { id },
    data: updateData,
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true
        }
      },
      company: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });

  logger.info('Evaluation updated', { evaluationId: id });

  res.status(200).json({
    success: true,
    data: updatedEvaluation,
    message: 'Evaluación actualizada exitosamente'
  });
});

/**
 * @desc    Delete evaluation
 * @route   DELETE /api/evaluations/:id
 * @access  Private
 */
export const deleteEvaluation = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const evaluation = await prisma.evaluation.findUnique({ 
    where: { id } 
  });

  if (!evaluation) {
    return res.status(404).json({ 
      success: false, 
      error: 'Evaluación no encontrada' 
    });
  }

  await prisma.evaluation.delete({ where: { id } });

  logger.info('Evaluation deleted', { evaluationId: id });

  res.status(200).json({ 
    success: true, 
    message: 'Evaluación eliminada exitosamente' 
  });
});

/**
 * @desc    Get evaluation statistics
 * @route   GET /api/evaluations/stats
 * @access  Private
 */
export const getEvaluationStats = asyncHandler(async (req, res) => {
  try {
    const evaluations = await prisma.evaluation.findMany({
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    const stats = {
      total: evaluations.length,
      byStatus: {
        PENDING: evaluations.filter(e => e.status === 'PENDING').length,
        IN_PROGRESS: evaluations.filter(e => e.status === 'IN_PROGRESS').length,
        COMPLETED: evaluations.filter(e => e.status === 'COMPLETED').length,
        EXPIRED: evaluations.filter(e => e.status === 'EXPIRED').length
      },
      byType: {
        PERSONALITY: evaluations.filter(e => e.type === 'PERSONALITY').length,
        TECHNICAL: evaluations.filter(e => e.type === 'TECHNICAL').length,
        CULTURAL_FIT: evaluations.filter(e => e.type === 'CULTURAL_FIT').length,
        PERFORMANCE: evaluations.filter(e => e.type === 'PERFORMANCE').length
      },
      averageScore: evaluations.filter(e => e.score !== null).length > 0
        ? evaluations
            .filter(e => e.score !== null)
            .reduce((acc, e) => acc + e.score, 0) / evaluations.filter(e => e.score !== null).length
        : 0
    };

    res.status(200).json({ 
      success: true, 
      data: stats 
    });

  } catch (error) {
    console.error('❌ Error in getEvaluationStats:', error);
    logger.error('Error fetching evaluation stats', { 
      error: error.message 
    });

    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @desc    Export evaluations
 * @route   GET /api/evaluations/export
 * @access  Private
 */
export const exportEvaluations = asyncHandler(async (req, res) => {
  const { format = 'json' } = req.query;

  const evaluations = await prisma.evaluation.findMany({
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true
        }
      },
      company: {
        select: {
          name: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  if (format === 'csv') {
    const csv = [
      ['ID', 'Usuario', 'Email', 'Tipo', 'Estado', 'Puntuación', 'Compañía', 'Fecha Creación', 'Fecha Completado'],
      ...evaluations.map(evaluation => [
        evaluation.id,
        `${evaluation.user.firstName} ${evaluation.user.lastName}`,
        evaluation.user.email,
        evaluation.type,
        evaluation.status,
        evaluation.score || 'N/A',
        evaluation.company.name,
        new Date(evaluation.createdAt).toLocaleDateString(),
        evaluation.completedAt ? new Date(evaluation.completedAt).toLocaleDateString() : 'N/A'
      ].map(cell => `"${cell}"`))
    ].map(row => row.join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=evaluations_${new Date().toISOString()}.csv`);
    return res.send(csv);
  }

  res.status(200).json({
    success: true,
    data: evaluations,
    exportedAt: new Date().toISOString()
  });
});