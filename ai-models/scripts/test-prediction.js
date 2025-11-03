#!/usr/bin/env node

import { BurnoutPredictor } from '../src/prediction/burnoutPredictor.js';
import { logger } from '../../backend/src/utils/logger.js';

async function testPrediction() {
  try {
    console.log('\n🧪 Testing Burnout Predictor...\n');

    // Inicializar predictor
    const predictor = new BurnoutPredictor();
    await predictor.initialize();

    // Casos de prueba
    const testCases = [
      {
        name: 'Empleado Saludable',
        features: [
          0.3,  // workload_score (bajo)
          0.2,  // stress_level (bajo)
          0.5,  // work_hours_weekly (40h/semana normalizado)
          0.8,  // job_satisfaction (alto)
          0.9,  // work_life_balance (alto)
          0.8,  // manager_support (alto)
          0.8,  // team_support (alto)
          0.7,  // job_autonomy (bueno)
          0.7,  // growth_opportunities (bueno)
          0.8,  // recognition (alto)
          0.3,  // tenure_years (3 años)
          0.2,  // overtime_frequency (bajo)
          0.8,  // vacation_days_used (alto)
          0.8,  // sleep_quality (bueno)
          0.1   // physical_symptoms (bajo)
        ]
      },
      {
        name: 'Empleado en Riesgo Alto',
        features: [
          0.9,  // workload_score (muy alto)
          0.9,  // stress_level (muy alto)
          0.8,  // work_hours_weekly (64h/semana)
          0.3,  // job_satisfaction (bajo)
          0.2,  // work_life_balance (bajo)
          0.3,  // manager_support (bajo)
          0.4,  // team_support (bajo)
          0.3,  // job_autonomy (bajo)
          0.2,  // growth_opportunities (bajo)
          0.2,  // recognition (bajo)
          0.5,  // tenure_years (15 años)
          0.9,  // overtime_frequency (muy alto)
          0.2,  // vacation_days_used (bajo)
          0.3,  // sleep_quality (malo)
          0.8   // physical_symptoms (alto)
        ]
      },
      {
        name: 'Empleado Riesgo Moderado',
        features: [
          0.6,  // workload_score (moderado)
          0.5,  // stress_level (moderado)
          0.6,  // work_hours_weekly (48h/semana)
          0.5,  // job_satisfaction (moderado)
          0.5,  // work_life_balance (moderado)
          0.6,  // manager_support (moderado)
          0.6,  // team_support (moderado)
          0.5,  // job_autonomy (moderado)
          0.5,  // growth_opportunities (moderado)
          0.5,  // recognition (moderado)
          0.4,  // tenure_years (12 años)
          0.6,  // overtime_frequency (moderado)
          0.5,  // vacation_days_used (moderado)
          0.5,  // sleep_quality (moderado)
          0.5   // physical_symptoms (moderado)
        ]
      }
    ];

    // Probar cada caso
    for (const testCase of testCases) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`📋 Test: ${testCase.name}`);
      console.log('='.repeat(60));

      const result = await predictor.predict(testCase.features);

      console.log(`\n🎯 Prediction Results:`);
      console.log(`   Risk Level: ${result.riskLevel.toUpperCase()}`);
      console.log(`   Confidence: ${(result.confidence * 100).toFixed(1)}%`);
      console.log(`   Burnout Score: ${(result.burnoutScore * 100).toFixed(1)}%`);
      
      console.log(`\n📊 Probabilities:`);
      Object.entries(result.probabilities).forEach(([label, prob]) => {
        const bar = '█'.repeat(Math.round(prob * 30));
        console.log(`   ${label.padEnd(15)}: ${bar} ${(prob * 100).toFixed(1)}%`);
      });

      console.log(`\n💡 Interpretation:`);
      console.log(`   ${result.interpretation.message}`);
      console.log(`   Severity: ${result.interpretation.severity}`);
      console.log(`   ${result.interpretation.description}`);

      console.log(`\n📝 Recommendations:`);
      result.recommendations.immediate.slice(0, 3).forEach((rec, idx) => {
        console.log(`   ${idx + 1}. ${rec}`);
      });
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ All tests completed successfully!');
    console.log('='.repeat(60) + '\n');

    predictor.dispose();

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    logger.error('Test error', { error: error.stack });
    process.exit(1);
  }
}

testPrediction();