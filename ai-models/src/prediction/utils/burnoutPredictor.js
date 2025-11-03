import * as tf from '@tensorflow/tfjs-node';
import { logger } from '../../../backend/src/utils/logger.js';
import { ModelPersistence } from './utils/modelPersistence.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Servicio de predicción de burnout
 */
export class BurnoutPredictor {
  constructor(modelPath = null) {
    this.model = null;
    this.config = null;
    this.metadata = null;
    this.modelPath = modelPath || path.join(__dirname, '../../trained-models/burnout_predictor');
    this.isReady = false;
  }

  /**
   * Inicializar predictor cargando el modelo
   */
  async initialize() {
    try {
      logger.info('🔄 Initializing Burnout Predictor...');
      
      const persistence = new ModelPersistence({});
      const loaded = await persistence.load(this.modelPath);
      
      this.model = loaded.model;
      this.config = loaded.config;
      this.metadata = loaded.metadata;
      this.isReady = true;
      
      logger.info('✅ Burnout Predictor initialized successfully');
      logger.info(`📊 Model version: ${this.metadata.modelInfo.version}`);
      logger.info(`📊 Model accuracy: ${(this.metadata.evaluationResults?.accuracy * 100 || 0).toFixed(2)}%`);
      
      return true;
    } catch (error) {
      logger.error('Failed to initialize Burnout Predictor', { error: error.message });
      throw error;
    }
  }

  /**
   * Predecir riesgo de burnout
   */
  async predict(features) {
    if (!this.isReady) {
      throw new Error('Predictor not initialized. Call initialize() first.');
    }

    try {
      // Validar features
      this.validateFeatures(features);

      // Normalizar features si es necesario
      const normalizedFeatures = this.normalizeFeatures(features);

      // Crear tensor
      const inputTensor = tf.tensor2d([normalizedFeatures]);

      // Realizar predicción
      const prediction = this.model.predict(inputTensor);
      const probabilities = await prediction.data();

      // Limpiar tensores
      inputTensor.dispose();
      prediction.dispose();

      // Procesar resultados
      const results = this.processPredictionResults(probabilities);

      logger.info('Prediction completed', {
        riskLevel: results.riskLevel,
        confidence: results.confidence
      });

      return results;

    } catch (error) {
      logger.error('Prediction failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Predecir batch de empleados
   */
  async predictBatch(featuresArray) {
    if (!this.isReady) {
      throw new Error('Predictor not initialized. Call initialize() first.');
    }

    try {
      logger.info(`📊 Processing batch of ${featuresArray.length} predictions...`);

      const normalizedBatch = featuresArray.map(features => 
        this.normalizeFeatures(features)
      );

      const inputTensor = tf.tensor2d(normalizedBatch);
      const predictions = this.model.predict(inputTensor);
      const probabilitiesArray = await predictions.array();

      inputTensor.dispose();
      predictions.dispose();

      const results = probabilitiesArray.map(probabilities => 
        this.processPredictionResults(probabilities)
      );

      logger.info(`✅ Batch prediction completed: ${results.length} predictions`);

      return results;

    } catch (error) {
      logger.error('Batch prediction failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Validar features de entrada
   */
  validateFeatures(features) {
    if (!Array.isArray(features)) {
      if (typeof features === 'object') {
        // Convertir objeto a array basado en config
        const featureArray = this.config.inputFeatures.map(name => features[name]);
        return featureArray;
      }
      throw new Error('Features must be an array or object');
    }

    if (features.length !== this.config.inputFeatures.length) {
      throw new Error(
        `Expected ${this.config.inputFeatures.length} features, got ${features.length}`
      );
    }

    // Validar que todos los valores estén entre 0 y 1
    const invalidFeatures = features.filter(f => f < 0 || f > 1 || isNaN(f));
    if (invalidFeatures.length > 0) {
      throw new Error('All features must be numbers between 0 and 1');
    }

    return features;
  }

  /**
   * Normalizar features (si es necesario)
   */
  normalizeFeatures(features) {
    // Si features es un objeto, convertir a array
    if (typeof features === 'object' && !Array.isArray(features)) {
      return this.config.inputFeatures.map(name => {
        const value = features[name];
        if (value === undefined) {
          throw new Error(`Missing feature: ${name}`);
        }
        return value;
      });
    }

    return features;
  }

  /**
   * Procesar resultados de predicción
   */
  processPredictionResults(probabilities) {
    const probabilitiesArray = Array.from(probabilities);
    
    // Encontrar clase con mayor probabilidad
    const maxProb = Math.max(...probabilitiesArray);
    const predictedClass = probabilitiesArray.indexOf(maxProb);
    
    // Calcular score continuo de burnout
    const burnoutScore = this.calculateContinuousScore(probabilitiesArray);

    // Crear objeto de resultado
    const result = {
      riskLevel: this.config.outputLabels[predictedClass],
      riskIndex: predictedClass,
      confidence: maxProb,
      burnoutScore: burnoutScore,
      probabilities: {},
      interpretation: this.interpretResults(predictedClass, maxProb, burnoutScore),
      recommendations: this.generateRecommendations(predictedClass, burnoutScore),
      timestamp: new Date().toISOString()
    };

    // Agregar probabilidades por clase
    this.config.outputLabels.forEach((label, idx) => {
      result.probabilities[label] = probabilitiesArray[idx];
    });

    return result;
  }

  /**
   * Calcular score continuo (0-1)
   */
  calculateContinuousScore(probabilities) {
    // Ponderación: 0, 0.2, 0.5, 0.75, 0.95
    const weights = [0, 0.2, 0.5, 0.75, 0.95];
    let score = 0;

    probabilities.forEach((prob, idx) => {
      score += prob * weights[idx];
    });

    return Math.round(score * 1000) / 1000; // 3 decimales
  }

  /**
   * Interpretar resultados
   */
  interpretResults(classIndex, confidence, score) {
    const interpretations = {
      0: {
        message: 'Sin riesgo de burnout detectado',
        severity: 'low',
        description: 'El empleado muestra indicadores saludables de bienestar laboral.'
      },
      1: {
        message: 'Riesgo bajo de burnout',
        severity: 'low',
        description: 'Hay señales tempranas que requieren atención preventiva.'
      },
      2: {
        message: 'Riesgo moderado de burnout',
        severity: 'medium',
        description: 'Se recomienda implementar medidas de apoyo y seguimiento.'
      },
      3: {
        message: 'Riesgo alto de burnout',
        severity: 'high',
        description: 'Se requiere intervención inmediata y apoyo profesional.'
      },
      4: {
        message: 'Riesgo crítico de burnout',
        severity: 'critical',
        description: 'Situación urgente que requiere atención profesional inmediata.'
      }
    };

    return {
      ...interpretations[classIndex],
      confidence: confidence > 0.8 ? 'high' : confidence > 0.6 ? 'medium' : 'low',
      scorePercentage: Math.round(score * 100)
    };
  }

  /**
   * Generar recomendaciones personalizadas
   */
  generateRecommendations(classIndex, score) {
    const recommendations = {
      0: [
        'Mantener prácticas actuales de bienestar',
        'Continuar con el equilibrio trabajo-vida',
        'Participar en programas de desarrollo profesional'
      ],
      1: [
        'Monitorear carga de trabajo regularmente',
        'Asegurar uso completo de días de vacaciones',
        'Mantener comunicación abierta con el manager',
        'Considerar técnicas de manejo del estrés'
      ],
      2: [
        'Revisar y ajustar carga de trabajo',
        'Programar sesiones con RRHH o manager',
        'Implementar pausas regulares durante el día',
        'Evaluar redistribución de responsabilidades',
        'Considerar apoyo de coach o mentor'
      ],
      3: [
        'Intervención inmediata del equipo de RRHH',
        'Reunión urgente con manager y RRHH',
        'Evaluación de reubicación o cambio de rol',
        'Acceso a recursos de salud mental',
        'Tiempo de descanso o licencia médica',
        'Plan de acción personalizado de 30 días'
      ],
      4: [
        'Atención profesional inmediata requerida',
        'Contactar servicios de salud ocupacional',
        'Considerar licencia médica temporal',
        'Evaluación psicológica profesional',
        'Plan de recuperación estructurado',
        'Seguimiento semanal por 3 meses',
        'Posible reubicación o ajuste de rol'
      ]
    };

    return {
      immediate: recommendations[classIndex],
      priority: classIndex >= 3 ? 'urgent' : classIndex >= 2 ? 'high' : 'normal',
      followUp: this.generateFollowUpPlan(classIndex)
    };
  }

  /**
   * Generar plan de seguimiento
   */
  generateFollowUpPlan(classIndex) {
    const plans = {
      0: { frequency: 'quarterly', duration: 'ongoing' },
      1: { frequency: 'monthly', duration: '3 months' },
      2: { frequency: 'bi-weekly', duration: '2 months' },
      3: { frequency: 'weekly', duration: '1 month' },
      4: { frequency: 'daily', duration: '2 weeks' }
    };

    return plans[classIndex];
  }

  /**
   * Obtener información del modelo
   */
  getModelInfo() {
    if (!this.isReady) {
      return null;
    }

    return {
      name: this.metadata.modelInfo.name,
      version: this.metadata.modelInfo.version,
      accuracy: this.metadata.evaluationResults?.accuracy,
      features: this.config.inputFeatures,
      labels: this.config.outputLabels,
      createdAt: this.metadata.savedAt
    };
  }

  /**
   * Verificar si el predictor está listo
   */
  isInitialized() {
    return this.isReady;
  }

  /**
   * Liberar recursos
   */
  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
      this.isReady = false;
      logger.info('✅ Burnout Predictor disposed');
    }
  }
}

// Singleton instance
let predictorInstance = null;

/**
 * Obtener instancia singleton del predictor
 */
export async function getBurnoutPredictor(modelPath = null) {
  if (!predictorInstance) {
    predictorInstance = new BurnoutPredictor(modelPath);
    await predictorInstance.initialize();
  }
  return predictorInstance;
}

/**
 * Predecir burnout (función helper)
 */
export async function predictBurnout(features) {
  const predictor = await getBurnoutPredictor();
  return await predictor.predict(features);
}