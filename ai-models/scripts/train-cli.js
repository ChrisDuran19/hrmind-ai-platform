#!/usr/bin/env node

import { trainBurnoutModel, MODEL_CONFIG } from '../src/prediction/trainBurnout.js';
import { logger } from '../../backend/src/utils/logger.js';
import { Command } from 'commander';

const program = new Command();

program
  .name('train-burnout')
  .description('Train the HRMind burnout prediction model')
  .version('1.0.0')
  .option('-s, --samples <number>', 'Number of training samples', '10000')
  .option('-e, --epochs <number>', 'Number of training epochs', '200')
  .option('-b, --batch-size <number>', 'Batch size', '32')
  .option('-lr, --learning-rate <number>', 'Learning rate', '0.001')
  .option('--no-save', 'Do not save the model')
  .option('--no-report', 'Do not generate training report')
  .option('-o, --output <path>', 'Custom output path for the model')
  .option('-v, --verbose', 'Verbose logging')
  .parse(process.argv);

const options = program.opts();

async function main() {
  try {
    console.log('\n🚀 Starting Burnout Model Training...\n');

    // Crear configuración personalizada
    const customConfig = {
      ...MODEL_CONFIG,
      hyperparameters: {
        ...MODEL_CONFIG.hyperparameters,
        epochs: parseInt(options.epochs),
        batchSize: parseInt(options.batchSize),
        learningRate: parseFloat(options.learningRate)
      }
    };

    const trainingOptions = {
      samples: parseInt(options.samples),
      saveModel: options.save,
      generateReport: options.report,
      customConfig: customConfig
    };

    if (options.verbose) {
      logger.info('Training options:', trainingOptions);
    }

    // Entrenar
    const result = await trainBurnoutModel(trainingOptions);

    console.log('\n✅ Training completed successfully!\n');
    console.log('📊 Final Results:');
    console.log(`   Accuracy: ${(result.results.accuracy * 100).toFixed(2)}%`);
    console.log(`   Precision: ${(result.results.precision * 100).toFixed(2)}%`);
    console.log(`   Recall: ${(result.results.recall * 100).toFixed(2)}%`);
    console.log(`   F1-Score: ${(result.results.f1Score * 100).toFixed(2)}%\n`);

    if (options.output) {
      console.log(`📁 Model saved to: ${options.output}\n`);
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

main();