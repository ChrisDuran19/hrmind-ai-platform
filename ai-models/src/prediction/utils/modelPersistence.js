import * as tf from '@tensorflow/tfjs-node';
import { logger } from '../../../../backend/src/utils/logger.js';
import fs from 'fs/promises';
import path from 'path';

export class ModelPersistence {
  constructor(config) {
    this.config = config;
  }

  /**
   * Guardar modelo completo con metadata
   */
  async save(model, metadata, outputPath) {
    try {
      // Crear directorio si no existe
      await fs.mkdir(outputPath, { recursive: true });

      // 1. Guardar modelo de TensorFlow
      logger.info('💾 Saving TensorFlow model...');
      const modelPath = path.join(outputPath, 'model');
      await model.save(`file://${modelPath}`);
      logger.info(`✅ Model saved to ${modelPath}`);

      // 2. Guardar metadata completa
      logger.info('💾 Saving metadata...');
      const metadataPath = path.join(outputPath, 'metadata.json');
      const fullMetadata = {
        ...metadata,
        modelInfo: {
          name: this.config.name,
          version: this.config.version,
          inputShape: model.inputs[0].shape,
          outputShape: model.outputs[0].shape,
          totalParams: model.countParams(),
          layers: model.layers.length
        },
        features: {
          names: this.config.inputFeatures,
          count: this.config.inputFeatures.length
        },
        labels: {
          names: this.config.outputLabels,
          count: this.config.outputLabels.length
        },
        savedAt: new Date().toISOString()
      };

      await fs.writeFile(
        metadataPath,
        JSON.stringify(fullMetadata, null, 2)
      );
      logger.info(`✅ Metadata saved to ${metadataPath}`);

      // 3. Guardar configuración
      logger.info('💾 Saving configuration...');
      const configPath = path.join(outputPath, 'config.json');
      await fs.writeFile(
        configPath,
        JSON.stringify(this.config, null, 2)
      );
      logger.info(`✅ Configuration saved to ${configPath}`);

      // 4. Guardar historial de entrenamiento
      if (metadata.trainingHistory) {
        logger.info('💾 Saving training history...');
        const historyPath = path.join(outputPath, 'training_history.json');
        await fs.writeFile(
          historyPath,
          JSON.stringify(metadata.trainingHistory, null, 2)
        );
        logger.info(`✅ Training history saved to ${historyPath}`);
      }

      // 5. Guardar resultados de evaluación
      if (metadata.evaluationResults) {
        logger.info('💾 Saving evaluation results...');
        const evalPath = path.join(outputPath, 'evaluation_results.json');
        await fs.writeFile(
          evalPath,
          JSON.stringify(metadata.evaluationResults, null, 2)
        );
        logger.info(`✅ Evaluation results saved to ${evalPath}`);
      }

      // 6. Crear archivo README
      await this.createReadme(outputPath, fullMetadata);

      // 7. Crear manifest
      await this.createManifest(outputPath, fullMetadata);

      logger.info('✅ All model artifacts saved successfully');

      return {
        success: true,
        paths: {
          model: modelPath,
          metadata: metadataPath,
          config: configPath
        }
      };

    } catch (error) {
      logger.error('Failed to save model', { error: error.message });
      throw error;
    }
  }

  /**
   * Cargar modelo completo
   */
  async load(modelPath) {
    try {
      logger.info(`📂 Loading model from ${modelPath}...`);

      // 1. Cargar modelo de TensorFlow
      const tfModelPath = path.join(modelPath, 'model', 'model.json');
      const model = await tf.loadLayersModel(`file://${tfModelPath}`);
      logger.info('✅ TensorFlow model loaded');

      // 2. Cargar metadata
      const metadataPath = path.join(modelPath, 'metadata.json');
      const metadataContent = await fs.readFile(metadataPath, 'utf-8');
      const metadata = JSON.parse(metadataContent);
      logger.info('✅ Metadata loaded');

      // 3. Cargar configuración
      const configPath = path.join(modelPath, 'config.json');
      const configContent = await fs.readFile(configPath, 'utf-8');
      const config = JSON.parse(configContent);
      logger.info('✅ Configuration loaded');

      // 4. Cargar historial (opcional)
      let trainingHistory = null;
      try {
        const historyPath = path.join(modelPath, 'training_history.json');
        const historyContent = await fs.readFile(historyPath, 'utf-8');
        trainingHistory = JSON.parse(historyContent);
        logger.info('✅ Training history loaded');
      } catch (error) {
        logger.warn('Training history not found or could not be loaded');
      }

      // 5. Cargar resultados de evaluación (opcional)
      let evaluationResults = null;
      try {
        const evalPath = path.join(modelPath, 'evaluation_results.json');
        const evalContent = await fs.readFile(evalPath, 'utf-8');
        evaluationResults = JSON.parse(evalContent);
        logger.info('✅ Evaluation results loaded');
      } catch (error) {
        logger.warn('Evaluation results not found or could not be loaded');
      }

      logger.info('✅ Model loaded successfully');

      return {
        model,
        metadata,
        config,
        trainingHistory,
        evaluationResults
      };

    } catch (error) {
      logger.error('Failed to load model', { error: error.message });
      throw error;
    }
  }

  /**
   * Crear archivo README
   */
  async createReadme(outputPath, metadata) {
    const readme = `# ${metadata.modelInfo.name} v${metadata.modelInfo.version}

## Model Information

- **Name**: ${metadata.modelInfo.name}
- **Version**: ${metadata.modelInfo.version}
- **Created**: ${metadata.savedAt}
- **Framework**: TensorFlow.js

## Architecture

- **Input Shape**: ${JSON.stringify(metadata.modelInfo.inputShape)}
- **Output Shape**: ${JSON.stringify(metadata.modelInfo.outputShape)}
- **Total Parameters**: ${metadata.modelInfo.totalParams.toLocaleString()}
- **Layers**: ${metadata.modelInfo.layers}

## Features

The model uses ${metadata.features.count} input features:

${metadata.features.names.map((name, idx) => `${idx + 1}. ${name}`).join('\n')}

## Output Classes

The model predicts ${metadata.labels.count} risk levels:

${metadata.labels.names.map((name, idx) => `${idx + 1}. ${name}`).join('\n')}

## Performance Metrics

${metadata.evaluationResults ? `
- **Accuracy**: ${(metadata.evaluationResults.accuracy * 100).toFixed(2)}%
- **Precision**: ${(metadata.evaluationResults.precision * 100).toFixed(2)}%
- **Recall**: ${(metadata.evaluationResults.recall * 100).toFixed(2)}%
- **F1-Score**: ${(metadata.evaluationResults.f1Score * 100).toFixed(2)}%
` : 'Evaluation metrics not available'}

## Usage

\`\`\`javascript
import * as tf from '@tensorflow/tfjs-node';

// Load the model
const model = await tf.loadLayersModel('file://./model/model.json');

// Prepare input features
const features = [
  // ... 15 normalized features
];

// Make prediction
const prediction = model.predict(tf.tensor2d([features]));
const probabilities = await prediction.data();
const riskLevel = probabilities.indexOf(Math.max(...probabilities));

console.log('Risk Level:', ${JSON.stringify(metadata.labels.names)}[riskLevel]);
\`\`\`

## Files

- \`model/\` - TensorFlow.js model files
- \`metadata.json\` - Model metadata and information
- \`config.json\` - Training configuration
- \`training_history.json\` - Training metrics history
- \`evaluation_results.json\` - Evaluation metrics
- \`manifest.json\` - File manifest
- \`README.md\` - This file

## Notes

This model is designed to predict burnout risk levels based on employee work-related factors.
It should be used as a supplementary tool alongside professional assessment.

---
Generated by HRMind AI Platform
`;

    const readmePath = path.join(outputPath, 'README.md');
    await fs.writeFile(readmePath, readme);
    logger.info(`✅ README created at ${readmePath}`);
  }

  /**
   * Crear archivo manifest
   */
  async createManifest(outputPath, metadata) {
    const manifest = {
      name: metadata.modelInfo.name,
      version: metadata.modelInfo.version,
      type: 'tensorflow-js-model',
      format: 'layers-model',
      createdAt: metadata.savedAt,
      files: {
        model: 'model/model.json',
        weights: 'model/weights.bin',
        metadata: 'metadata.json',
        config: 'config.json',
        readme: 'README.md'
      },
      checksums: {},
      requirements: {
        'tensorflow-js': '^4.0.0',
        'node': '>=16.0.0'
      }
    };

    const manifestPath = path.join(outputPath, 'manifest.json');
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
    logger.info(`✅ Manifest created at ${manifestPath}`);
  }

  /**
   * Exportar modelo para producción (optimizado)
   */
  async exportForProduction(model, outputPath) {
    logger.info('🚀 Exporting optimized model for production...');

    try {
      // Crear directorio de producción
      const prodPath = path.join(outputPath, 'production');
      await fs.mkdir(prodPath, { recursive: true });

      // Guardar modelo optimizado
      await model.save(`file://${prodPath}`);

      // Crear configuración de producción
      const prodConfig = {
        modelPath: './model.json',
        inputFeatures: this.config.inputFeatures,
        outputLabels: this.config.outputLabels,
        version: this.config.version,
        optimized: true,
        exportedAt: new Date().toISOString()
      };

      await fs.writeFile(
        path.join(prodPath, 'config.json'),
        JSON.stringify(prodConfig, null, 2)
      );

      logger.info(`✅ Production model exported to ${prodPath}`);

      return prodPath;

    } catch (error) {
      logger.error('Failed to export production model', { error: error.message });
      throw error;
    }
  }

  /**
   * Crear snapshot del modelo
   */
  async createSnapshot(model, metadata, snapshotName) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const snapshotPath = path.join(
      path.dirname(metadata.modelInfo.name),
      'snapshots',
      `${snapshotName}_${timestamp}`
    );

    await this.save(model, metadata, snapshotPath);
    logger.info(`📸 Snapshot created: ${snapshotPath}`);

    return snapshotPath;
  }

  /**
   * Listar versiones disponibles
   */
  async listVersions(basePath) {
    try {
      const entries = await fs.readdir(basePath, { withFileTypes: true });
      const versions = [];

      for (const entry of entries) {
        if (entry.isDirectory()) {
          const metadataPath = path.join(basePath, entry.name, 'metadata.json');
          try {
            const content = await fs.readFile(metadataPath, 'utf-8');
            const metadata = JSON.parse(content);
            versions.push({
              name: entry.name,
              version: metadata.modelInfo.version,
              savedAt: metadata.savedAt,
              accuracy: metadata.evaluationResults?.accuracy
            });
          } catch (error) {
            logger.warn(`Could not read metadata for ${entry.name}`);
          }
        }
      }

      return versions.sort((a, b) => 
        new Date(b.savedAt) - new Date(a.savedAt)
      );

    } catch (error) {
      logger.error('Failed to list versions', { error: error.message });
      return [];
    }
  }

  /**
   * Comparar dos versiones de modelo
   */
  async compareVersions(path1, path2) {
    try {
      const model1 = await this.load(path1);
      const model2 = await this.load(path2);

      const comparison = {
        version1: {
          name: model1.metadata.modelInfo.name,
          version: model1.metadata.modelInfo.version,
          accuracy: model1.evaluationResults?.accuracy,
          params: model1.metadata.modelInfo.totalParams,
          savedAt: model1.metadata.savedAt
        },
        version2: {
          name: model2.metadata.modelInfo.name,
          version: model2.metadata.modelInfo.version,
          accuracy: model2.evaluationResults?.accuracy,
          params: model2.metadata.modelInfo.totalParams,
          savedAt: model2.metadata.savedAt
        },
        differences: {
          accuracyDiff: model2.evaluationResults?.accuracy - model1.evaluationResults?.accuracy,
          paramsDiff: model2.metadata.modelInfo.totalParams - model1.metadata.modelInfo.totalParams
        }
      };

      return comparison;

    } catch (error) {
      logger.error('Failed to compare versions', { error: error.message });
      throw error;
    }
  }

  /**
   * Validar integridad del modelo guardado
   */
  async validateModelIntegrity(modelPath) {
    const requiredFiles = [
      'model/model.json',
      'metadata.json',
      'config.json'
    ];

    const issues = [];

    for (const file of requiredFiles) {
      const filePath = path.join(modelPath, file);
      try {
        await fs.access(filePath);
      } catch (error) {
        issues.push(`Missing required file: ${file}`);
      }
    }

    // Verificar que el modelo se puede cargar
    try {
      await this.load(modelPath);
    } catch (error) {
      issues.push(`Model cannot be loaded: ${error.message}`);
    }

    return {
      valid: issues.length === 0,
      issues
    };
  }
}