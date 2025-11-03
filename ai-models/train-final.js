// train-final.js - Versión corregida
import * as tf from '@tensorflow/tfjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n╔════════════════════════════════════════════════════╗');
console.log('║        HRMIND AI - BURNOUT MODEL TRAINING         ║');
console.log('╚════════════════════════════════════════════════════╝\n');

function generateData(samples) {
  console.log(`📊 Generating ${samples} training samples...`);
  const features = [];
  const labels = [];

  for (let i = 0; i < samples; i++) {
    const stress = Math.random();
    const workload = Math.random();
    const satisfaction = Math.random();
    const balance = Math.random();
    const support = Math.random();
    
    const feature = [
      workload, stress, Math.random(), satisfaction, balance, 
      support, Math.random(), Math.random(), Math.random(), 
      Math.random(), Math.random(), Math.random(), Math.random(), 
      Math.random(), Math.random()
    ];

    const burnoutScore = 
      workload * 0.3 + stress * 0.3 + (1 - satisfaction) * 0.2 + 
      (1 - balance) * 0.1 + (1 - support) * 0.1;

    features.push(feature);
    
    const label = new Array(5).fill(0);
    if (burnoutScore < 0.3) label[0] = 1;
    else if (burnoutScore < 0.5) label[1] = 1;
    else if (burnoutScore < 0.7) label[2] = 1;
    else if (burnoutScore < 0.85) label[3] = 1;
    else label[4] = 1;
    
    labels.push(label);
  }

  console.log('✅ Data generated\n');
  return { features, labels };
}

function createModel() {
  console.log('🏗️  Creating model...');
  
  const model = tf.sequential({
    layers: [
      tf.layers.dense({ inputShape: [15], units: 128, activation: 'relu' }),
      tf.layers.dropout({ rate: 0.3 }),
      tf.layers.dense({ units: 64, activation: 'relu' }),
      tf.layers.dropout({ rate: 0.25 }),
      tf.layers.dense({ units: 32, activation: 'relu' }),
      tf.layers.dense({ units: 5, activation: 'softmax' })
    ]
  });

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy']
  });

  console.log(`✅ Model created\n`);
  return model;
}

// Handler personalizado para guardar
class NodeFileSystemHandler {
  constructor(path) {
    this.path = path;
  }

  async save(modelArtifacts) {
    if (!fs.existsSync(this.path)) {
      fs.mkdirSync(this.path, { recursive: true });
    }

    const weightsManifest = [{
      paths: ['weights.bin'],
      weights: modelArtifacts.weightSpecs
    }];

    const modelJSON = {
      modelTopology: modelArtifacts.modelTopology,
      weightsManifest: weightsManifest,
      format: modelArtifacts.format,
      generatedBy: modelArtifacts.generatedBy,
      convertedBy: modelArtifacts.convertedBy
    };

    const modelPath = path.join(this.path, 'model.json');
    const weightsPath = path.join(this.path, 'weights.bin');

    fs.writeFileSync(modelPath, JSON.stringify(modelJSON, null, 2));
    fs.writeFileSync(weightsPath, Buffer.from(modelArtifacts.weightData));

    return { modelArtifactsInfo: { dateSaved: new Date(), modelTopologyType: 'JSON' } };
  }
}

async function train() {
  try {
    const data = generateData(10000);
    const splitIdx = 8000;

    const trainX = tf.tensor2d(data.features.slice(0, splitIdx));
    const trainY = tf.tensor2d(data.labels.slice(0, splitIdx));
    const testX = tf.tensor2d(data.features.slice(splitIdx));
    const testY = tf.tensor2d(data.labels.slice(splitIdx));

    const model = createModel();

    console.log('🎯 Training...\n');
    console.log('Epoch | Loss    | Acc     | Val Loss | Val Acc');
    console.log('-'.repeat(55));

    const start = Date.now();

    await model.fit(trainX, trainY, {
      epochs: 100,
      batchSize: 32,
      validationSplit: 0.2,
      shuffle: true,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          if ((epoch + 1) % 10 === 0 || epoch === 0) {
            console.log(
              `${(epoch + 1).toString().padStart(5)} | ` +
              `${logs.loss.toFixed(4)} | ` +
              `${logs.acc.toFixed(4)} | ` +
              `${logs.val_loss.toFixed(4)}  | ` +
              `${logs.val_acc.toFixed(4)}`
            );
          }
        }
      }
    });

    console.log(`\n✅ Done in ${((Date.now() - start) / 60000).toFixed(2)} min\n`);

    const evaluation = model.evaluate(testX, testY);
    const testAcc = (await evaluation[1].data())[0];

    console.log(`📈 Test Accuracy: ${(testAcc * 100).toFixed(2)}%\n`);

    // Guardar usando handler personalizado
    console.log('💾 Saving model...');
    const savePath = path.join(__dirname, 'trained-models', 'burnout_predictor');
    const handler = new NodeFileSystemHandler(savePath);
    await model.save(handler);
    
    console.log(`✅ Saved to: ${savePath}\n`);

    // Guardar metadata
    const metadata = {
      version: '1.0.0',
      accuracy: testAcc,
      createdAt: new Date().toISOString()
    };
    fs.writeFileSync(path.join(savePath, 'metadata.json'), JSON.stringify(metadata, null, 2));

    trainX.dispose();
    trainY.dispose();
    testX.dispose();
    testY.dispose();
    evaluation.forEach(t => t.dispose());

    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║              TRAINING SUCCESS!                     ║');
    console.log('╚════════════════════════════════════════════════════╝\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

train();