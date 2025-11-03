import fetch from 'node-fetch';

const API_URL = 'http://localhost:3000/api';

async function testPredictionAPI() {
  console.log('\n🧪 Testing Burnout Prediction API\n');

  try {
    // 1. Health check del servicio
    console.log('1️⃣ Testing health endpoint...');
    const healthRes = await fetch(`${API_URL}/predictions/health`);
    const health = await healthRes.json();
    console.log('✅ Health:', health.status);
    console.log('   Model ready:', health.model.ready);

    // 2. Información del modelo
    console.log('\n2️⃣ Getting model info...');
    const infoRes = await fetch(`${API_URL}/predictions/model/info`);
    const info = await infoRes.json();
    console.log('✅ Model:', info.data.name);
    console.log('   Parameters:', info.data.parameters);

    // 3. Predicción individual - Empleado saludable
    console.log('\n3️⃣ Testing prediction - Healthy employee...');
    const healthyEmployee = {
      employeeId: 'EMP001',
      workload: 0.3,
      stress: 0.2,
      workHours: 0.5,
      satisfaction: 0.8,
      workLifeBalance: 0.9,
      managerSupport: 0.8,
      teamSupport: 0.8,
      autonomy: 0.7,
      growth: 0.7,
      recognition: 0.8,
      tenure: 0.3,
      overtime: 0.2,
      vacationUsed: 0.8,
      sleepQuality: 0.8,
      physicalSymptoms: 0.1
    };

    const pred1Res = await fetch(`${API_URL}/predictions/burnout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(healthyEmployee)
    });
    const pred1 = await pred1Res.json();
    console.log('✅ Prediction:', pred1.data.riskLevel);
    console.log('   Confidence:', (pred1.data.confidence * 100).toFixed(1) + '%');

    // 4. Predicción - Empleado en riesgo alto
    console.log('\n4️⃣ Testing prediction - High risk employee...');
    const highRiskEmployee = {
      employeeId: 'EMP002',
      workload: 0.9,
      stress: 0.9,
      workHours: 0.8,
      satisfaction: 0.3,
      workLifeBalance: 0.2,
      managerSupport: 0.3,
      teamSupport: 0.4,
      autonomy: 0.3,
      growth: 0.2,
      recognition: 0.2,
      tenure: 0.5,
      overtime: 0.9,
      vacationUsed: 0.2,
      sleepQuality: 0.3,
      physicalSymptoms: 0.8
    };

    const pred2Res = await fetch(`${API_URL}/predictions/burnout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(highRiskEmployee)
    });
    const pred2 = await pred2Res.json();
    console.log('✅ Prediction:', pred2.data.riskLevel);
    console.log('   Confidence:', (pred2.data.confidence * 100).toFixed(1) + '%');
    console.log('   Recommendations:', pred2.data.recommendations.immediate[0]);

    console.log('\n✅ All tests passed!\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

testPredictionAPI();