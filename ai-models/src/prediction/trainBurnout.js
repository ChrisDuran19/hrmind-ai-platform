import * as tf from '@tensorflow/tfjs-node';
import { logger } from '../../../backend/src/utils/logger.js';
import { BurnoutDataGenerator } from './utils/burnoutDataGenerator.js';
import { ModelEvaluator } from './utils/modelEvaluator.js';
import { ModelPersistence } from './utils/modelPersistence.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Configuración del modelo de burnout
 */
const MODEL_CONFIG = {
  name: 'burnout_predictor',
  version: '2.0.0',
  inputFeatures: [
    'workload_score',        // 0-1: Carga de trabajo
    'stress_level',          // 0-1: Nivel de estrés reportado
    'work_hours_weekly',     // Normalizado: horas semanales / 80
    'job_satisfaction',      // 0-1: Satisfacción laboral
    'work_life_balance',     // 0-1: Balance vida-trabajo
    'manager_support',       // 0-1: Apoyo del manager
    'team_support',          // 0-1: Apoyo del equipo
    'job_autonomy',          // 0-1: Autonomía en el trabajo
    'growth_opportunities',  // 0-1: Oportunidades de crecimiento
    'recognition',           // 0-1: Reconocimiento recibido
    'tenure_years',          // Normalizado: años / 30
    'overtime_frequency',    // 0-1: Frecuencia de horas extras
    'vacation_days_used',    // Normalizado: días usados / días disponibles
    'sleep_quality',         // 0-1: Calidad del sueño
    'physical_symptoms'      // 0-1: Síntomas físicos reportados
  ],
  outputLabels: [
    'no_burnout',           // 0: Sin riesgo (0-0.3)
    'low_risk',             // 1: Riesgo bajo (0.3-0.5)
    'medium_risk',          // 2: Riesgo medio (0.5-0.7)
    'high_risk',            // 3: Riesgo alto (0.7-0.85)
    'critical_risk'         // 4: Riesgo crítico (0.85-1.0)
  ],
  hyperparameters: {
    learningRate: 0.001,
    epochs: 200,
    batchSize: 32,
    validationSplit: 0.2,
    earlyStoppingPatience: 15,
    reduceLRPatience: 8
  }
};

/**
 * Clase principal para entrenar el modelo de burnout
 */
export class BurnoutModelTrainer {
  constructor(config = MODEL_CONFIG) {
    this.config = config;
    this.model = null;
    this.trainingHistory = null;
    this.evaluationResults = null;
  }

  /**
   * Crear arquitectura del modelo
   */
  createModel() {
    logger.info('🏗️  Creating model architecture...');
    
    const model = tf.sequential({
      name: this.config.name
    });

    // Input Layer + Primera capa oculta
    model.add(tf.layers.dense({
      inputShape: [this.config.inputFeatures.length],
      units: 128,
      activation: 'relu',
      kernelInitializer: 'heNormal',
      kernelRegularizer: tf.regularizers.l2({ l2: 0.001 }),
      name: 'dense_input'
    }));
    model.add(tf.layers.batchNormalization({ name: 'bn_1' }));
    model.add(tf.layers.dropout({ rate: 0.3, name: 'dropout_1' }));

    // Segunda capa oculta
    model.add(tf.layers.dense({
      units: 64,
      activation: 'relu',
      kernelInitializer: 'heNormal',
      kernelRegularizer: tf.regularizers.l2({ l2: 0.001 }),
      name: 'dense_2'
    }));
    model.add(tf.layers.batchNormalization({ name: 'bn_2' }));
    model.add(tf.layers.dropout({ rate: 0.25, name: 'dropout_2' }));

    // Tercera capa oculta
    model.add(tf.layers.dense({
      units: 32,
      activation: 'relu',
      kernelInitializer: 'heNormal',
      name: 'dense_3'
    }));
    model.add(tf.layers.batchNormalization({ name: 'bn_3' }));
    model.add(tf.layers.dropout({ rate: 0.2, name: 'dropout_3' }));

    // Capa de salida (clasificación multi-clase)
    model.add(tf.layers.dense({
      units: this.config.outputLabels.length,
      activation: 'softmax',
      name: 'output'
    }));

    // Compilar modelo
    model.compile({
      optimizer: tf.train.adam(this.config.hyperparameters.learningRate),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy', 'categoricalAccuracy']
    });

    this.model = model;
    
    logger.info('✅ Model architecture created successfully');
    logger.info(`📊 Total parameters: ${model.countParams()}`);
    
    // Imprimir resumen del modelo
    model.summary();
    
    return model;
  }

  /**
   * Preparar datos para entrenamiento
   */
  async prepareData(samples = 10000) {
    logger.info(`📊 Generating ${samples} training samples...`);
    
    const dataGenerator = new BurnoutDataGenerator(this.config);
    const data = await dataGenerator.generateDataset(samples);
    
    // Dividir en train y test
    const splitIndex = Math.floor(samples * 0.8);
    
    const trainData = {
      features: data.features.slice(0, splitIndex),
      labels: data.labels.slice(0, splitIndex)
    };
    
    const testData = {
      features: data.features.slice(splitIndex),
      labels: data.labels.slice(splitIndex)
    };
    
    logger.info(`✅ Data prepared: ${trainData.features.length} train, ${testData.features.length} test`);
    
    return { trainData, testData, metadata: data.metadata };
  }

  /**
   * Crear callbacks para el entrenamiento
   */
  createCallbacks() {
    const callbacks = {
      onEpochEnd: async (epoch, logs) => {
        const progress = ((epoch + 1) / this.config.hyperparameters.epochs * 100).toFixed(1);
        
        logger.info(
          `Epoch ${epoch + 1}/${this.config.hyperparameters.epochs} (${progress}%) - ` +
          `Loss: ${logs.loss.toFixed(4)} - Acc: ${logs.acc.toFixed(4)} - ` +
          `Val Loss: ${logs.val_loss.toFixed(4)} - Val Acc: ${logs.val_acc.toFixed(4)}`
        );

        // Guardar checkpoint cada 20 épocas
        if ((epoch + 1) % 20 === 0) {
          await this.saveCheckpoint(epoch + 1, logs);
        }
      },
      onTrainBegin: () => {
        logger.info('========================================');
        logger.info('🎯 Training started...');
        logger.info('========================================');
      },
      onTrainEnd: () => {
        logger.info('========================================');
        logger.info('✅ Training completed!');
        logger.info('========================================');
      }
    };

    return callbacks;
  }

  /**
   * Early stopping y reduce learning rate
   */
  createAdvancedCallbacks() {
    let bestLoss = Infinity;
    let bestAccuracy = 0;
    let patience = 0;
    let lrPatience = 0;
    let bestWeights = null;
    let currentLR = this.config.hyperparameters.learningRate;

    return {
      onEpochEnd: async (epoch, logs) => {
        // Early Stopping
        if (logs.val_loss < bestLoss) {
          bestLoss = logs.val_loss;
          bestAccuracy = logs.val_acc;
          patience = 0;
          lrPatience = 0;
          bestWeights = this.model.getWeights();
          logger.info(`🎯 New best model at epoch ${epoch + 1} - Loss: ${bestLoss.toFixed(4)}, Acc: ${bestAccuracy.toFixed(4)}`);
        } else {
          patience++;
          lrPatience++;

          // Reduce Learning Rate
          if (lrPatience >= this.config.hyperparameters.reduceLRPatience) {
            currentLR *= 0.5;
            this.model.optimizer.learningRate = currentLR;
            logger.info(`📉 Reducing learning rate to ${currentLR}`);
            lrPatience = 0;
          }

          // Early Stopping
          if (patience >= this.config.hyperparameters.earlyStoppingPatience) {
            logger.info(`⏹️  Early stopping triggered at epoch ${epoch + 1}`);
            logger.info(`📊 Best validation loss: ${bestLoss.toFixed(4)}`);
            logger.info(`📊 Best validation accuracy: ${bestAccuracy.toFixed(4)}`);
            this.model.setWeights(bestWeights);
            this.model.stopTraining = true;
          }
        }
      }
    };
  }

  /**
   * Entrenar el modelo
   */
  async train(trainData) {
    if (!this.model) {
      this.createModel();
    }

    logger.info('🚀 Starting model training...');
    logger.info(`📈 Training samples: ${trainData.features.length}`);

    const xs = tf.tensor2d(trainData.features);
    const ys = tf.tensor2d(trainData.labels);

    try {
      const standardCallbacks = this.createCallbacks();
      const advancedCallbacks = this.createAdvancedCallbacks();

      const history = await this.model.fit(xs, ys, {
        epochs: this.config.hyperparameters.epochs,
        batchSize: this.config.hyperparameters.batchSize,
        validationSplit: this.config.hyperparameters.validationSplit,
        shuffle: true,
        callbacks: [standardCallbacks, advancedCallbacks],
        verbose: 0
      });

      this.trainingHistory = history;
      
      logger.info('✅ Training completed successfully!');
      logger.info(`📊 Final Loss: ${history.history.loss[history.history.loss.length - 1].toFixed(4)}`);
      logger.info(`📊 Final Accuracy: ${history.history.acc[history.history.acc.length - 1].toFixed(4)}`);
      
      return history;
    } finally {
      xs.dispose();
      ys.dispose();
    }
  }

  /**
   * Evaluar el modelo
   */
  async evaluate(testData) {
    logger.info('========================================');
    logger.info('📊 Evaluating model performance...');
    logger.info('========================================');
    
    const evaluator = new ModelEvaluator(this.model, this.config);
    this.evaluationResults = await evaluator.evaluate(testData);
    
    logger.info('✅ Evaluation completed');
    logger.info(`📈 Test Accuracy: ${(this.evaluationResults.accuracy * 100).toFixed(2)}%`);
    logger.info(`📈 Test Loss: ${this.evaluationResults.loss.toFixed(4)}`);
    logger.info(`📈 Precision: ${(this.evaluationResults.precision * 100).toFixed(2)}%`);
    logger.info(`📈 Recall: ${(this.evaluationResults.recall * 100).toFixed(2)}%`);
    logger.info(`📈 F1-Score: ${(this.evaluationResults.f1Score * 100).toFixed(2)}%`);
    
    return this.evaluationResults;
  }

  /**
   * Guardar modelo entrenado
   */
  async saveModel(outputPath = null) {
    if (!outputPath) {
      outputPath = path.join(__dirname, '../../trained-models', this.config.name);
    }

    logger.info('========================================');
    logger.info(`💾 Saving model to ${outputPath}...`);

    const persistence = new ModelPersistence(this.config);
    await persistence.save(this.model, {
      trainingHistory: this.trainingHistory,
      evaluationResults: this.evaluationResults,
      config: this.config,
      timestamp: new Date().toISOString(),
      version: this.config.version
    }, outputPath);

    logger.info('✅ Model saved successfully!');
    logger.info('========================================');
  }

  /**
   * Guardar checkpoint durante entrenamiento
   */
  async saveCheckpoint(epoch, logs) {
    const checkpointPath = path.join(
      __dirname,
      '../../trained-models/checkpoints',
      `${this.config.name}_epoch_${epoch}`
    );

    try {
      await fs.mkdir(path.dirname(checkpointPath), { recursive: true });
      await this.model.save(`file://${checkpointPath}`);
      
      // Guardar métricas del checkpoint
      const metricsPath = path.join(path.dirname(checkpointPath), `metrics_epoch_${epoch}.json`);
      await fs.writeFile(metricsPath, JSON.stringify({
        epoch,
        loss: logs.loss,
        accuracy: logs.acc,
        val_loss: logs.val_loss,
        val_accuracy: logs.val_acc,
        timestamp: new Date().toISOString()
      }, null, 2));
      
      logger.debug(`💾 Checkpoint saved at epoch ${epoch}`);
    } catch (error) {
      logger.error('Failed to save checkpoint', { error: error.message });
    }
  }

  /**
   * Generar reporte de entrenamiento completo
   */
  async generateTrainingReport() {
    logger.info('========================================');
    logger.info('📄 Generating comprehensive training report...');
    logger.info('========================================');

    const report = {
      metadata: {
        modelName: this.config.name,
        version: this.config.version,
        timestamp: new Date().toISOString(),
        trainingDuration: this.trainingHistory ? 
          `${this.trainingHistory.epoch.length} epochs` : 'N/A'
      },
      architecture: {
        layers: this.model.layers.map(layer => ({
          name: layer.name,
          type: layer.getClassName(),
          units: layer.units || 'N/A',
          activation: layer.activation ? layer.activation.getClassName() : 'N/A',
          params: layer.countParams()
        })),
        totalParams: this.model.countParams(),
        trainableParams: this.model.trainableWeights.reduce((sum, w) => sum + w.size, 0)
      },
      features: {
        inputFeatures: this.config.inputFeatures,
        featureCount: this.config.inputFeatures.length,
        outputLabels: this.config.outputLabels,
        classCount: this.config.outputLabels.length
      },
      hyperparameters: this.config.hyperparameters,
      training: this.trainingHistory ? {
        epochs: this.trainingHistory.epoch.length,
        finalMetrics: {
          loss: this.trainingHistory.history.loss[this.trainingHistory.history.loss.length - 1],
          accuracy: this.trainingHistory.history.acc[this.trainingHistory.history.acc.length - 1],
          val_loss: this.trainingHistory.history.val_loss[this.trainingHistory.history.val_loss.length - 1],
          val_accuracy: this.trainingHistory.history.val_acc[this.trainingHistory.history.val_acc.length - 1]
        },
        bestMetrics: {
          bestValLoss: Math.min(...this.trainingHistory.history.val_loss),
          bestValAccuracy: Math.max(...this.trainingHistory.history.val_acc),
          bestTrainLoss: Math.min(...this.trainingHistory.history.loss),
          bestTrainAccuracy: Math.max(...this.trainingHistory.history.acc)
        },
        history: {
          loss: this.trainingHistory.history.loss,
          accuracy: this.trainingHistory.history.acc,
          val_loss: this.trainingHistory.history.val_loss,
          val_accuracy: this.trainingHistory.history.val_acc
        }
      } : null,
      evaluation: this.evaluationResults,
      recommendations: this.generateRecommendations()
    };

    const reportPath = path.join(
      __dirname,
      '../../trained-models/reports',
      `${this.config.name}_report_${Date.now()}.json`
    );

    await fs.mkdir(path.dirname(reportPath), { recursive: true });
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

    logger.info(`✅ Comprehensive report saved to ${reportPath}`);
    logger.info('========================================');

    return report;
  }

  /**
   * Generar recomendaciones basadas en resultados
   */
  generateRecommendations() {
    const recommendations = [];

    if (this.evaluationResults) {
      const acc = this.evaluationResults.accuracy;
      
      if (acc < 0.7) {
        recommendations.push('Consider increasing model complexity or training data');
        recommendations.push('Review feature engineering and data quality');
      } else if (acc > 0.95) {
        recommendations.push('Model might be overfitting - consider adding regularization');
        recommendations.push('Validate with real-world data');
      } else {
        recommendations.push('Model performance is within acceptable range');
      }

      if (this.evaluationResults.confusionMatrix) {
        recommendations.push('Review confusion matrix for class-specific improvements');
      }
    }

    return recommendations;
  }
}

/**
 * Función principal de entrenamiento
 */
export async function trainBurnoutModel(options = {}) {
  const {
    samples = 10000,
    saveModel = true,
    generateReport = true,
    customConfig = null
  } = options;

  console.log('\n');
  logger.info('╔════════════════════════════════════════════════════╗');
  logger.info('║   BURNOUT PREDICTION MODEL TRAINING PIPELINE      ║');
  logger.info('╚════════════════════════════════════════════════════╝');
  console.log('\n');

  try {
    // Crear trainer
    const config = customConfig || MODEL_CONFIG;
    const trainer = new BurnoutModelTrainer(config);

    // 1. Preparar datos
    logger.info('📊 Step 1/5: Preparing training data...');
    const { trainData, testData, metadata } = await trainer.prepareData(samples);

    // 2. Crear modelo
    logger.info('🏗️  Step 2/5: Creating model architecture...');
    trainer.createModel();

    // 3. Entrenar modelo
    logger.info('🎯 Step 3/5: Training model...');
    await trainer.train(trainData);

    // 4. Evaluar modelo
    logger.info('📈 Step 4/5: Evaluating model...');
    await trainer.evaluate(testData);

    // 5. Guardar modelo y reporte
    logger.info('💾 Step 5/5: Saving model and generating reports...');
    
    if (saveModel) {
      await trainer.saveModel();
    }

    if (generateReport) {
      await trainer.generateTrainingReport();
    }

    console.log('\n');
    logger.info('╔════════════════════════════════════════════════════╗');
    logger.info('║        TRAINING PIPELINE COMPLETED SUCCESSFULLY    ║');
    logger.info('╚════════════════════════════════════════════════════╝');
    console.log('\n');

    return {
      success: true,
      model: trainer.model,
      results: trainer.evaluationResults,
      config: trainer.config
    };

  } catch (error) {
    logger.error('❌ Training pipeline failed', {
      error: error.message,
      stack: error.stack
    });

    throw error;
  } finally {
    // Limpiar memoria de TensorFlow
    tf.disposeVariables();
  }
}

// Ejecutar si es el archivo principal
if (import.meta.url === `file://${process.argv[1]}`) {
  trainBurnoutModel({
    samples: 15000,
    saveModel: true,
    generateReport: true
  }).catch(error => {
    logger.error('Training script failed', { error: error.message });
    process.exit(1);
  });
}

export { MODEL_CONFIG };