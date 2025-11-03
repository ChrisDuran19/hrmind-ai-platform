import * as tf from '@tensorflow/tfjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from '../../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class BurnoutPredictionService {
  constructor() {
    this.model = null;
    this.isReady = false;
    this.labels = [
      'Sin Riesgo',
      'Riesgo Bajo',
      'Riesgo Medio',
      'Riesgo Alto',
      'Riesgo Crítico'
    ];
  }

  // Handler personalizado para cargar modelos
  createFileSystemHandler(modelPath) {
    return {
      async load() {
        const modelJsonPath = path.join(modelPath, 'model.json');
        const weightsPath = path.join(modelPath, 'weights.bin');

        const modelJSON = JSON.parse(fs.readFileSync(modelJsonPath, 'utf8'));
        const weightData = fs.readFileSync(weightsPath);

        return {
          modelTopology: modelJSON.modelTopology,
          weightSpecs: modelJSON.weightsManifest[0].weights,
          weightData: weightData.buffer.slice(
            weightData.byteOffset,
            weightData.byteOffset + weightData.byteLength
          ),
          format: modelJSON.format,
          generatedBy: modelJSON.generatedBy,
          convertedBy: modelJSON.convertedBy
        };
      }
    };
  }

  async initialize() {
    try {
      if (this.isReady) {
        logger.info('Burnout prediction service already initialized');
        return;
      }

      logger.info('🤖 Initializing Burnout Prediction Service...');

      const modelPath = path.join(__dirname, '../../../../ai-models/trained-models/burnout_predictor');
      
      // Verificar que el modelo existe
      if (!fs.existsSync(path.join(modelPath, 'model.json'))) {
        throw new Error(`Model not found at ${modelPath}`);
      }

      const handler = this.createFileSystemHandler(modelPath);
      this.model = await tf.loadLayersModel(handler);

      this.isReady = true;
      logger.info('✅ Burnout Prediction Service initialized successfully');
      logger.info(`📊 Model loaded with ${this.model.countParams()} parameters`);

    } catch (error) {
      logger.error('❌ Failed to initialize Burnout Prediction Service', {
        error: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  async predict(employeeData) {
    if (!this.isReady) {
      throw new Error('Burnout Prediction Service not initialized');
    }

    try {
      // Validar datos de entrada
      this.validateInput(employeeData);

      // Preparar features (15 características)
      const features = this.prepareFeatures(employeeData);

      // Hacer predicción
      const inputTensor = tf.tensor2d([features]);
      const prediction = this.model.predict(inputTensor);
      const probabilities = await prediction.data();

      // Limpiar tensores
      inputTensor.dispose();
      prediction.dispose();

      // Procesar resultados
      const result = this.processResults(probabilities, employeeData);

      logger.info('Prediction completed', {
        employeeId: employeeData.employeeId,
        riskLevel: result.riskLevel
      });

      return result;

    } catch (error) {
      logger.error('Prediction failed', { error: error.message });
      throw error;
    }
  }

  validateInput(data) {
    const required = [
      'workload', 'stress', 'workHours', 'satisfaction', 'workLifeBalance',
      'managerSupport', 'teamSupport', 'autonomy', 'growth', 'recognition',
      'tenure', 'overtime', 'vacationUsed', 'sleepQuality', 'physicalSymptoms'
    ];

    for (const field of required) {
      if (data[field] === undefined || data[field] === null) {
        throw new Error(`Missing required field: ${field}`);
      }
      if (typeof data[field] !== 'number' || data[field] < 0 || data[field] > 1) {
        throw new Error(`Invalid value for ${field}: must be between 0 and 1`);
      }
    }
  }

  prepareFeatures(data) {
    return [
      data.workload,
      data.stress,
      data.workHours,
      data.satisfaction,
      data.workLifeBalance,
      data.managerSupport,
      data.teamSupport,
      data.autonomy,
      data.growth,
      data.recognition,
      data.tenure,
      data.overtime,
      data.vacationUsed,
      data.sleepQuality,
      data.physicalSymptoms
    ];
  }

  processResults(probabilities, employeeData) {
    const probabilitiesArray = Array.from(probabilities);
    const maxProb = Math.max(...probabilitiesArray);
    const predictedClass = probabilitiesArray.indexOf(maxProb);

    // Calcular score continuo
    const weights = [0, 0.2, 0.5, 0.75, 0.95];
    const burnoutScore = probabilitiesArray.reduce((sum, prob, idx) => 
      sum + prob * weights[idx], 0
    );

    return {
      employeeId: employeeData.employeeId,
      riskLevel: this.labels[predictedClass],
      riskIndex: predictedClass,
      confidence: maxProb,
      burnoutScore: burnoutScore,
      probabilities: {
        sinRiesgo: probabilitiesArray[0],
        riesgoBajo: probabilitiesArray[1],
        riesgoMedio: probabilitiesArray[2],
        riesgoAlto: probabilitiesArray[3],
        riesgoCritico: probabilitiesArray[4]
      },
      recommendations: this.getRecommendations(predictedClass, burnoutScore),
      predictedAt: new Date().toISOString()
    };
  }

  getRecommendations(riskIndex, score) {
    const recommendations = {
      0: {
        priority: 'low',
        immediate: [
          'Mantener prácticas actuales de bienestar',
          'Continuar con el equilibrio trabajo-vida',
          'Participar en programas de desarrollo profesional'
        ],
        followUp: 'quarterly'
      },
      1: {
        priority: 'normal',
        immediate: [
          'Monitorear carga de trabajo regularmente',
          'Asegurar uso completo de días de vacaciones',
          'Mantener comunicación abierta con el manager'
        ],
        followUp: 'monthly'
      },
      2: {
        priority: 'high',
        immediate: [
          'Revisar y ajustar carga de trabajo',
          'Programar sesiones con RRHH',
          'Implementar pausas regulares',
          'Evaluar redistribución de responsabilidades'
        ],
        followUp: 'bi-weekly'
      },
      3: {
        priority: 'urgent',
        immediate: [
          'Intervención inmediata del equipo de RRHH',
          'Reunión urgente con manager',
          'Acceso a recursos de salud mental',
          'Plan de acción personalizado de 30 días'
        ],
        followUp: 'weekly'
      },
      4: {
        priority: 'critical',
        immediate: [
          'Atención profesional inmediata requerida',
          'Contactar servicios de salud ocupacional',
          'Considerar licencia médica temporal',
          'Evaluación psicológica profesional',
          'Plan de recuperación estructurado'
        ],
        followUp: 'daily'
      }
    };

    return recommendations[riskIndex];
  }

  async predictBatch(employeesData) {
    const results = [];
    
    for (const employeeData of employeesData) {
      try {
        const result = await this.predict(employeeData);
        results.push(result);
      } catch (error) {
        logger.error('Batch prediction failed for employee', {
          employeeId: employeeData.employeeId,
          error: error.message
        });
        results.push({
          employeeId: employeeData.employeeId,
          error: error.message
        });
      }
    }

    return results;
  }

  getModelInfo() {
    if (!this.isReady) {
      return { ready: false };
    }

    return {
      ready: true,
      name: 'Burnout Predictor',
      version: '1.0.0',
      parameters: this.model.countParams(),
      inputFeatures: 15,
      outputClasses: 5,
      labels: this.labels
    };
  }
}

// Singleton instance
let instance = null;

export const getBurnoutPredictionService = async () => {
  if (!instance) {
    instance = new BurnoutPredictionService();
    await instance.initialize();
  }
  return instance;
};

export default BurnoutPredictionService;