#!/usr/bin/env node

import { trainBurnoutModel } from '../src/prediction/trainBurnout.js';
import { logger } from '../../backend/src/utils/logger.js';

/**
 * Script para entrenar el modelo de burnout
 * 
 * Uso:
 *   node ai-models/scripts/train.js
 *   npm run train:burnout
 */

async function main() {
  try {
    console.log('\n');
    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║        HRMIND AI - BURNOUT MODEL TRAINING         ║');
    console.log('╚════════════════════════════════════════════════════╝');
    console.log('\n');

    // Configuración del entrenamiento
    const config = {
      samples: 15000,           // Número de muestras sintéticas
      saveModel: true,          // Guardar modelo al finalizar
      generateReport: true      // Generar reporte de entrenamiento
    };

    logger.info('Training configuration:', config);

    // Entrenar modelo
    const result = await trainBurnoutModel(config);

    console.log('\n');
    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║              TRAINING COMPLETED!                   ║');
    console.log('╚════════════════════════════════════════════════════╝');
    console.log('\n');

    console.log('📊 Results:');
    console.log(`   Accuracy: ${(result.results.accuracy * 100).toFixed(2)}%`);
    console.log(`   Loss: ${result.results.loss.toFixed(4)}`);
    console.log(`   F1-Score: ${(result.results.f1Score * 100).toFixed(2)}%`);

    console.log('\n✅ Model saved successfully!');
    console.log('📁 Location: ./ai-models/trained-models/burnout_predictor\n');

    process.exit(0);

  } catch (error) {
    console.error('\n❌ Training failed:', error.message);
    logger.error('Training error', { error: error.stack });
    process.exit(1);
  }
}

main();