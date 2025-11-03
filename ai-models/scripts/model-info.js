#!/usr/bin/env node

import { ModelPersistence } from '../src/prediction/utils/modelPersistence.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function showModelInfo() {
  try {
    const modelPath = path.join(__dirname, '../../ai-models/trained-models/burnout_predictor');
    
    console.log('\n📊 Loading model information...\n');

    const persistence = new ModelPersistence({});
    const loaded = await persistence.load(modelPath);

    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║              MODEL INFORMATION                     ║');
    console.log('╚════════════════════════════════════════════════════╝\n');

    console.log('📦 Basic Info:');
    console.log(`   Name: ${loaded.metadata.modelInfo.name}`);
    console.log(`   Version: ${loaded.metadata.modelInfo.version}`);
    console.log(`   Created: ${new Date(loaded.metadata.savedAt).toLocaleString()}`);

    console.log('\n🏗️  Architecture:');
    console.log(`   Total Parameters: ${loaded.metadata.modelInfo.totalParams.toLocaleString()}`);
    console.log(`   Layers: ${loaded.metadata.modelInfo.layers}`);
    console.log(`   Input Shape: ${JSON.stringify(loaded.metadata.modelInfo.inputShape)}`);
    console.log(`   Output Shape: ${JSON.stringify(loaded.metadata.modelInfo.outputShape)}`);

    console.log('\n📊 Performance:');
    if (loaded.evaluationResults) {
      console.log(`   Accuracy: ${(loaded.evaluationResults.accuracy * 100).toFixed(2)}%`);
      console.log(`   Precision: ${(loaded.evaluationResults.precision * 100).toFixed(2)}%`);
      console.log(`   Recall: ${(loaded.evaluationResults.recall * 100).toFixed(2)}%`);
      console.log(`   F1-Score: ${(loaded.evaluationResults.f1Score * 100).toFixed(2)}%`);
    } else {
      console.log('   No evaluation data available');
    }

    console.log('\n📝 Input Features:');
    loaded.config.inputFeatures.forEach((feature, idx) => {
      console.log(`   ${(idx + 1).toString().padStart(2)}. ${feature}`);
    });

    console.log('\n🎯 Output Classes:');
    loaded.config.outputLabels.forEach((label, idx) => {
      console.log(`   ${idx}. ${label}`);
    });

    console.log('\n');

    loaded.model.dispose();

  } catch (error) {
    console.error('\n❌ Error loading model:', error.message);
    process.exit(1);
  }
}

showModelInfo();