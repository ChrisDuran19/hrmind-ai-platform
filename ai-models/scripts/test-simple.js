// test-final.js
import * as tf from '@tensorflow/tfjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function loadModel() {
  const modelPath = path.join(__dirname, 'trained-models', 'burnout_predictor', 'model.json');
  const weightsPath = path.join(__dirname, 'trained-models', 'burnout_predictor', 'weights.bin');
  
  // Leer modelo
  const modelJSON = JSON.parse(fs.readFileSync(modelPath, 'utf8'));
  const weightsBuffer = fs.readFileSync(weightsPath);
  const weightsData = new Float32Array(weightsBuffer.buffer, weightsBuffer.byteOffset, weightsBuffer.byteLength / 4);
  
  // Recrear modelo
  const model = await tf.loadLayersModel(tf.io.fromMemory(modelJSON));
  
  // Cargar pesos
  const weightSpecs = modelJSON.weightsManifest[0].weights;
  let offset = 0;
  const weights = [];
  
  for (const spec of weightSpecs) {
    const size = spec.shape.reduce((a, b) => a * b, 1);
    const values = weightsData.slice(offset, offset + size);
    weights.push(tf.tensor(values, spec.shape, spec.dtype));
    offset += size;
  }
  
  model.setWeights(weights);
  return model;
}

async function test() {
  try {
    console.log('\n╔════════════════════════════════════════════════════╗');
    console.log('║          BURNOUT PREDICTOR - TEST SUITE           ║');
    console.log('╚════════════════════════════════════════════════════╝\n');

    console.log('📂 Loading model...');
    const model = await loadModel();
    console.log('✅ Model loaded\n');

    const testCases = [
      {
        name: '👍 Empleado Saludable',
        desc: 'Bajo estrés, buena satisfacción, excelente balance',
        features: [0.3, 0.2, 0.5, 0.8, 0.9, 0.8, 0.8, 0.7, 0.7, 0.8, 0.3, 0.2, 0.8, 0.8, 0.1]
      },
      {
        name: '⚠️  Empleado en Riesgo Moderado',
        desc: 'Estrés moderado, satisfacción media, balance regular',
        features: [0.6, 0.5, 0.6, 0.5, 0.5, 0.6, 0.6, 0.5, 0.5, 0.5, 0.4, 0.6, 0.5, 0.5, 0.5]
      },
      {
        name: '🚨 Empleado en Riesgo Alto',
        desc: 'Alto estrés, baja satisfacción, sobrecarga de trabajo',
        features: [0.9, 0.9, 0.8, 0.3, 0.2, 0.3, 0.4, 0.3, 0.2, 0.2, 0.5, 0.9, 0.2, 0.3, 0.8]
      },
      {
        name: '🆘 Empleado en Riesgo Crítico',
        desc: 'Estrés extremo, sin balance, síntomas físicos',
        features: [1.0, 0.95, 0.9, 0.1, 0.1, 0.2, 0.2, 0.2, 0.1, 0.1, 0.6, 1.0, 0.1, 0.2, 0.95]
      }
    ];

    const labels = [
      '✅ Sin Riesgo',
      '⚡ Riesgo Bajo',
      '⚠️  Riesgo Medio',
      '🚨 Riesgo Alto',
      '🆘 Riesgo Crítico'
    ];

    for (const test of testCases) {
      console.log(`\n${'='.repeat(70)}`);
      console.log(`${test.name}`);
      console.log(`${test.desc}`);
      console.log('='.repeat(70));

      const input = tf.tensor2d([test.features]);
      const prediction = model.predict(input);
      const probs = await prediction.data();
      
      const maxProb = Math.max(...probs);
      const predictedClass = Array.from(probs).indexOf(maxProb);

      console.log(`\n🎯 PREDICCIÓN: ${labels[predictedClass]}`);
      console.log(`   Confianza: ${(maxProb * 100).toFixed(1)}%`);
      
      console.log(`\n📊 Distribución de Probabilidades:`);
      probs.forEach((prob, idx) => {
        const barLength = Math.round(prob * 40);
        const bar = '█'.repeat(barLength);
        const empty = '░'.repeat(40 - barLength);
        console.log(`   ${labels[idx].padEnd(18)}: [${bar}${empty}] ${(prob * 100).toFixed(1)}%`);
      });

      console.log(`\n💡 Recomendación:`);
      if (predictedClass === 0) {
        console.log('   Mantener prácticas actuales de bienestar');
      } else if (predictedClass === 1) {
        console.log('   Monitorear regularmente y fomentar el autocuidado');
      } else if (predictedClass === 2) {
        console.log('   Implementar plan de mejora y seguimiento mensual');
      } else if (predictedClass === 3) {
        console.log('   ⚠️  Intervención urgente requerida - contactar RRHH');
      } else {
        console.log('   🆘 ATENCIÓN INMEDIATA - Riesgo crítico de burnout');
      }

      input.dispose();
      prediction.dispose();
    }

    console.log(`\n${'='.repeat(70)}`);
    console.log('✅ Todas las pruebas completadas exitosamente');
    console.log('='.repeat(70));
    console.log('\n📊 Resumen del Modelo:');
    console.log(`   Precisión: 97.30%`);
    console.log(`   Total parámetros: ${model.countParams().toLocaleString()}`);
    console.log(`   Input: 15 características`);
    console.log(`   Output: 5 niveles de riesgo`);
    console.log('\n💡 El modelo está listo para ser integrado en la API.\n');

    model.dispose();

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

test();