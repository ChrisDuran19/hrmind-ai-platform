// train-simple.js
import * as tf from '@tensorflow/tfjs';
import * as tfn from '@tensorflow/tfjs-node';
import fs from 'fs';
import path from 'path';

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

  console.log('✅ Data generated successfully\n');
  return { features, labels };
}

function createModel() {
  console.log('🏗️  Creating neural network architecture...');
  
  const model = tf.sequential({
    layers: [
      tf.layers.dense({ 
        inputShape: [15], 
        units: 128, 
        activation: 'relu',
        kernelInitializer: 'heNormal',
        name: 'dense_input'
      }),
      tf.layers.dropout({ rate: 0.3, name: 'dropout_1' }),
      tf.layers.dense({ 
        units: 64, 
        activation: 'relu',
        kernelInitializer: 'heNormal',
        name: 'dense_2'
      }),
      tf.layers.dropout({ rate: 0.25, name: 'dropout_2' }),
      tf.layers.dense({ 
        units: 32, 
        activation: 'relu',
        kernelInitializer: 'heNormal',
        name: 'dense_3'
      }),
      tf.layers.dense({ 
        units: 5, 
        activation: 'softmax',
        name: 'output'
      })
    ]
  });

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy']
  });

  console.log(`✅ Model created successfully`);
  console.log(`📊 Total parameters: ${model.countParams().toLocaleString()}\n`);
  
  return model;
}

async function saveModelManually(model, savePath) {
  console.log('💾 Saving model manually...');
  
  // Crear directorio si no existe
  const dir = path.dirname(savePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Guardar usando tfjs-node handler
  try {
    await model.save(tfn.io.fileSystem(savePath));
    console.log(`✅ Model saved to: ${savePath}\n`);
    return true;
  } catch (error) {
    console.log('⚠️  tfjs-node not available, using alternative method...');
    
    // Método alternativo: guardar como JSON
    const modelJSON = model.toJSON();
    const weights = await model.getWeights();
    
    // Guardar arquitectura
    const modelPath = path.join(dir, 'model.json');
    fs.writeFileSync(modelPath, JSON.stringify(modelJSON, null, 2));
    
    // Guardar pesos
    const weightsData = [];
    for (const weight of weights) {
      const data = await weight.data();
      weightsData.push({
        shape: weight.shape,
        data: Array.from(data),
        dtype: weight.dtype
      });
    }
    
    const weightsPath = path.join(dir, 'weights.json');
    fs.writeFileSync(weightsPath, JSON.stringify(weightsData, null, 2));
    
    console.log(`✅ Model saved to: ${dir}\n`);
    return true;
  }
}

async function train() {
  try {
    const SAMPLES = 10000;
    const EPOCHS = 100;
    const BATCH_SIZE = 32;

    const data = generateData(SAMPLES);
    const splitIdx = Math.floor(SAMPLES * 0.8);

    console.log('📊 Preparing tensors...');
    const trainX = tf.tensor2d(data.features.slice(0, splitIdx));
    const trainY = tf.tensor2d(data.labels.slice(0, splitIdx));
    const testX = tf.tensor2d(data.features.slice(splitIdx));
    const testY = tf.tensor2d(data.labels.slice(splitIdx));

    console.log(`   Training samples: ${splitIdx}`);
    console.log(`   Test samples: ${SAMPLES - splitIdx}\n`);

    const model = createModel();

    console.log('🎯 Starting training...');
    console.log('⏱️  Estimated time: 5-10 minutes\n');
    console.log('Epoch | Loss    | Accuracy | Val Loss | Val Acc');
    console.log('-'.repeat(60));

    const startTime = Date.now();

    await model.fit(trainX, trainY, {
      epochs: EPOCHS,
      batchSize: BATCH_SIZE,
      validationSplit: 0.2,
      shuffle: true,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          if ((epoch + 1) % 10 === 0 || epoch === 0) {
            console.log(
              `${(epoch + 1).toString().padStart(5)} | ` +
              `${logs.loss.toFixed(4)} | ` +
              `${logs.acc.toFixed(4)}   | ` +
              `${logs.val_loss.toFixed(4)}  | ` +
              `${logs.val_acc.toFixed(4)}`
            );
          }
        }
      }
    });

    const trainingTime = ((Date.now() - startTime) / 1000 / 60).toFixed(2);
    console.log(`\n✅ Training completed in ${trainingTime} minutes!\n`);

    console.log('📊 Evaluating model on test set...');
    const evaluation = model.evaluate(testX, testY);
    const testLoss = (await evaluation[0].data())[0];
    const testAcc = (await evaluation[1].data())[0];

    console.log(`\n📈 Final Test Results:`);
    console.log(`   Loss:     ${testLoss.toFixed(4)}`);
    console.log(`   Accuracy: ${(testAcc * 100).toFixed(2)}%\n`);

    // Guardar modelo
    const savePath = path.join(process.cwd(), '..', 'trained-models', 'burnout_predictor');
    await saveModelManually(model, savePath);

    // Guardar metadata
    const metadata = {
      version: '1.0.0',
      createdAt: new Date().toISOString(),
      trainingTime: trainingTime,
      samples: SAMPLES,
      epochs: EPOCHS,
      accuracy: testAcc,
      loss: testLoss,
      inputFeatures: 15,
      outputClasses: 5
    };
    
    const metadataPath = path.join(savePath, 'metadata.json');
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));

    trainX.dispose();
    trainY.dispose();
    testX.dispose();
    testY.dispose();
    evaluation.forEach(t => t.dispose());

    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║         TRAINING COMPLETED SUCCESSFULLY!          ║');
    console.log('╚════════════════════════════════════════════════════╝\n');

    console.log('📝 Next steps:');
    console.log('   1. Test predictions: cd .. && node test-simple.js\n');

  } catch (error) {
    console.error('\n❌ Error during training:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

train();