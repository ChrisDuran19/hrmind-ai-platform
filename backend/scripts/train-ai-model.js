import * as tf from '@tensorflow/tfjs-node';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configurar Prisma con la URL de la base de datos desde el backend
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'mysql://root:Tomberry2701@localhost:3306/hrmind_db'
    }
  }
});

// Función para normalizar datos
function normalizeData(value, min, max) {
  return (value - min) / (max - min);
}

// Generar recomendaciones basadas en factores de riesgo
function generateRecommendations(factors) {
  const recommendations = [];
  
  if (factors.performanceScore < 0.6) {
    recommendations.push({
      priority: 'high',
      category: 'performance',
      title: 'Mejora del Rendimiento',
      message: 'El rendimiento está por debajo del promedio. Considera establecer metas claras y alcanzables.',
      actions: [
        'Revisar objetivos con el supervisor',
        'Solicitar capacitación adicional',
        'Implementar técnicas de gestión del tiempo'
      ]
    });
  }
  
  if (factors.overtimeHours > 0.5) {
    recommendations.push({
      priority: 'critical',
      category: 'workload',
      title: 'Reducción de Horas Extra',
      message: 'Exceso de horas extra detectado. El descanso es crucial para evitar el agotamiento.',
      actions: [
        'Delegar tareas cuando sea posible',
        'Establecer límites claros de horario',
        'Hablar con RRHH sobre la carga de trabajo'
      ]
    });
  }
  
  if (factors.stressLevel > 0.7) {
    recommendations.push({
      priority: 'high',
      category: 'stress',
      title: 'Gestión del Estrés',
      message: 'Alto nivel de estrés detectado. Es importante implementar técnicas de manejo.',
      actions: [
        'Practicar mindfulness o meditación',
        'Tomar descansos regulares durante el día',
        'Considerar apoyo psicológico profesional',
        'Realizar actividad física regular'
      ]
    });
  }
  
  if (factors.workLifeBalance < 0.4) {
    recommendations.push({
      priority: 'high',
      category: 'balance',
      title: 'Balance Vida-Trabajo',
      message: 'Desequilibrio entre vida personal y laboral. Prioriza tu bienestar.',
      actions: [
        'Establecer rutinas fuera del trabajo',
        'Desconectar dispositivos laborales después de horas',
        'Dedicar tiempo a hobbies y familia',
        'Tomar vacaciones programadas'
      ]
    });
  }
  
  if (factors.jobSatisfaction < 0.5) {
    recommendations.push({
      priority: 'medium',
      category: 'satisfaction',
      title: 'Satisfacción Laboral',
      message: 'La satisfacción laboral es baja. Explora oportunidades de mejora.',
      actions: [
        'Conversar sobre expectativas con tu supervisor',
        'Buscar proyectos alineados con tus intereses',
        'Explorar opciones de desarrollo profesional'
      ]
    });
  }
  
  return recommendations;
}

// Generar insights para el chatbot
function generateChatbotInsights(factors, burnoutRisk) {
  const insights = {
    riskLevel: burnoutRisk < 0.3 ? 'bajo' : burnoutRisk < 0.6 ? 'moderado' : 'alto',
    riskPercentage: (burnoutRisk * 100).toFixed(1),
    topConcerns: [],
    strengths: [],
    urgentActions: [],
    preventiveMeasures: [],
    emotionalState: '',
    workloadStatus: '',
    supportNeeded: [],
    wellnessScore: 0,
    trendAnalysis: ''
  };
  
  // Identificar principales preocupaciones
  if (factors.stressLevel > 0.7) insights.topConcerns.push('Alto nivel de estrés');
  if (factors.overtimeHours > 0.5) insights.topConcerns.push('Exceso de horas extra');
  if (factors.workLifeBalance < 0.4) insights.topConcerns.push('Desequilibrio vida-trabajo');
  if (factors.jobSatisfaction < 0.5) insights.topConcerns.push('Baja satisfacción laboral');
  
  // Identificar fortalezas
  if (factors.performanceScore > 0.8) insights.strengths.push('Excelente rendimiento');
  if (factors.workLifeBalance > 0.7) insights.strengths.push('Buen balance vida-trabajo');
  if (factors.jobSatisfaction > 0.7) insights.strengths.push('Alta satisfacción laboral');
  
  // Acciones urgentes
  if (burnoutRisk > 0.7) {
    insights.urgentActions.push('Considerar días de descanso inmediatos');
    insights.urgentActions.push('Hablar con supervisor sobre carga de trabajo');
    insights.urgentActions.push('Buscar apoyo psicológico profesional');
  } else if (burnoutRisk > 0.5) {
    insights.urgentActions.push('Implementar pausas regulares');
    insights.urgentActions.push('Revisar prioridades de tareas');
    insights.urgentActions.push('Establecer límites claros');
  }
  
  // Medidas preventivas
  insights.preventiveMeasures = [
    'Mantener rutina de ejercicio semanal',
    'Practicar técnicas de relajación diarias',
    'Desconectar dispositivos fuera de horario laboral',
    'Mantener comunicación abierta con el equipo',
    'Tomar vacaciones programadas'
  ];
  
  // Estado emocional
  if (burnoutRisk > 0.7) {
    insights.emotionalState = 'Es probable que te sientas abrumado/a y agotado/a. Es importante que busques apoyo.';
  } else if (burnoutRisk > 0.5) {
    insights.emotionalState = 'Podrías estar experimentando estrés moderado. Presta atención a las señales de tu cuerpo.';
  } else {
    insights.emotionalState = 'En general, tu bienestar emocional parece estable. Continúa con tus buenos hábitos.';
  }
  
  // Estado de carga de trabajo
  if (factors.overtimeHours > 0.6 && factors.workloadFactor > 0.7) {
    insights.workloadStatus = 'Sobrecarga crítica detectada';
  } else if (factors.overtimeHours > 0.4 || factors.workloadFactor > 0.6) {
    insights.workloadStatus = 'Carga de trabajo elevada';
  } else {
    insights.workloadStatus = 'Carga de trabajo manejable';
  }
  
  // Score de bienestar general (0-100)
  insights.wellnessScore = Math.round(
    (factors.performanceScore * 20 +
     (1 - factors.stressLevel) * 30 +
     factors.workLifeBalance * 30 +
     factors.jobSatisfaction * 20) * 100
  );
  
  // Análisis de tendencia
  if (burnoutRisk > 0.6) {
    insights.trendAnalysis = 'Tendencia preocupante. Se requiere intervención inmediata para evitar burnout severo.';
  } else if (burnoutRisk > 0.4) {
    insights.trendAnalysis = 'Señales de advertencia presentes. Implementa medidas preventivas ahora.';
  } else {
    insights.trendAnalysis = 'Situación estable. Mantén tus hábitos saludables actuales.';
  }
  
  return insights;
}

// Función para generar datos sintéticos adicionales
function generateSyntheticData(employees, multiplier = 50) {
  const syntheticData = [];
  const allFactors = [];
  
  employees.forEach(emp => {
    for (let i = 0; i < multiplier; i++) {
      const completedTasks = emp.tasks.filter(t => t.status === 'COMPLETED').length;
      const pendingTasks = emp.tasks.filter(t => t.status === 'PENDING').length;
      const inProgressTasks = emp.tasks.filter(t => t.status === 'IN_PROGRESS').length;
      const totalTasks = emp.tasks.length || 1;
      
      // Generar variaciones realistas
      const performanceVariation = emp.performanceScore + (Math.random() - 0.5) * 10;
      const stressLevel = Math.random();
      const workloadFactor = Math.random();
      const overtimeHours = Math.random() * 40;
      const projectComplexity = Math.random();
      const teamSize = Math.floor(Math.random() * 15) + 1;
      const yearsExperience = Math.floor(Math.random() * 20) + 1;
      const trainingHours = Math.floor(Math.random() * 100);
      const meetingsPerWeek = Math.floor(Math.random() * 20);
      const autonomyLevel = Math.random();
      const supportLevel = Math.random();
      const workLifeBalance = Math.random();
      const jobSatisfaction = Math.random();
      const recognitionScore = Math.random();
      const conflictLevel = Math.random();
      const deadlinePressure = Math.random();
      const resourceAvailability = Math.random();
      const roleClarityScore = Math.random();
      const careerGrowth = Math.random();
      const physicalHealthScore = Math.random();
      const emotionalIntelligence = Math.random();
      const communicationQuality = Math.random();
      const problemSolvingAbility = Math.random();
      const adaptabilityScore = Math.random();
      const leadershipQualities = Math.random();
      
      // Calcular riesgo de burnout basado en múltiples factores
      let burnoutRisk = 0;
      
      // Factor de rendimiento (peso: 18%)
      if (performanceVariation < 60) burnoutRisk += 0.28;
      else if (performanceVariation < 75) burnoutRisk += 0.14;
      else if (performanceVariation > 95) burnoutRisk += 0.06;
      
      // Factor de carga de trabajo (peso: 22%)
      if (overtimeHours > 30) burnoutRisk += 0.32;
      else if (overtimeHours > 20) burnoutRisk += 0.18;
      else if (overtimeHours > 10) burnoutRisk += 0.08;
      
      // Factor de estrés (peso: 18%)
      burnoutRisk += stressLevel * 0.28;
      
      // Factor de tareas pendientes (peso: 12%)
      const pendingRatio = pendingTasks / totalTasks;
      if (pendingRatio > 0.6) burnoutRisk += 0.20;
      else if (pendingRatio > 0.4) burnoutRisk += 0.12;
      
      // Factor de equilibrio vida-trabajo (peso: 12%)
      burnoutRisk += (1 - workLifeBalance) * 0.18;
      
      // Factor de satisfacción laboral (peso: 10%)
      burnoutRisk += (1 - jobSatisfaction) * 0.15;
      
      // Factores psicosociales (peso: 8%)
      if (meetingsPerWeek > 15) burnoutRisk += 0.04;
      if (autonomyLevel < 0.3) burnoutRisk += 0.05;
      if (supportLevel < 0.3) burnoutRisk += 0.06;
      if (conflictLevel > 0.7) burnoutRisk += 0.06;
      if (deadlinePressure > 0.8) burnoutRisk += 0.05;
      if (resourceAvailability < 0.4) burnoutRisk += 0.04;
      if (roleClarityScore < 0.4) burnoutRisk += 0.03;
      if (careerGrowth < 0.3) burnoutRisk += 0.04;
      if (recognitionScore < 0.3) burnoutRisk += 0.03;
      if (physicalHealthScore < 0.4) burnoutRisk += 0.06;
      if (emotionalIntelligence < 0.4) burnoutRisk += 0.03;
      if (communicationQuality < 0.4) burnoutRisk += 0.02;
      if (adaptabilityScore < 0.3) burnoutRisk += 0.03;
      
      // Normalizar entre 0 y 1
      burnoutRisk = Math.min(Math.max(burnoutRisk, 0), 1);
      
      const factors = {
        performanceScore: normalizeData(performanceVariation, 0, 100),
        completedTasksRatio: completedTasks / totalTasks,
        pendingTasksRatio: pendingTasks / totalTasks,
        inProgressTasksRatio: inProgressTasks / totalTasks,
        projectCount: normalizeData(emp.projects.length, 0, 20),
        stressLevel,
        workloadFactor,
        overtimeHours: normalizeData(overtimeHours, 0, 60),
        projectComplexity,
        teamSize: normalizeData(teamSize, 1, 20),
        yearsExperience: normalizeData(yearsExperience, 0, 30),
        trainingHours: normalizeData(trainingHours, 0, 150),
        meetingsPerWeek: normalizeData(meetingsPerWeek, 0, 30),
        autonomyLevel,
        supportLevel,
        workLifeBalance,
        jobSatisfaction,
        recognitionScore,
        conflictLevel,
        deadlinePressure,
        resourceAvailability,
        roleClarityScore,
        careerGrowth,
        physicalHealthScore,
        emotionalIntelligence,
        communicationQuality,
        problemSolvingAbility,
        adaptabilityScore,
        leadershipQualities,
      };
      
      syntheticData.push({
        inputs: Object.values(factors),
        output: burnoutRisk,
        factors: factors,
        recommendations: generateRecommendations(factors),
        insights: generateChatbotInsights(factors, burnoutRisk)
      });
      
      allFactors.push({ ...factors, burnoutRisk });
    }
  });
  
  return { syntheticData, allFactors };
}

// Función para dividir datos en entrenamiento y validación
function splitData(data, validationSplit = 0.2) {
  const shuffled = data.sort(() => Math.random() - 0.5);
  const splitIndex = Math.floor(data.length * (1 - validationSplit));
  
  return {
    training: shuffled.slice(0, splitIndex),
    validation: shuffled.slice(splitIndex),
  };
}

// Función para crear knowledge base para el chatbot
function createChatbotKnowledgeBase(allFactors) {
  const knowledgeBase = {
    patterns: {
      highRisk: [],
      moderateRisk: [],
      lowRisk: []
    },
    correlations: {},
    commonScenarios: [],
    interventionStrategies: []
  };
  
  // Analizar patrones por nivel de riesgo
  allFactors.forEach(factor => {
    const pattern = {
      stress: factor.stressLevel > 0.7 ? 'high' : factor.stressLevel > 0.4 ? 'medium' : 'low',
      workload: factor.workloadFactor > 0.7 ? 'high' : factor.workloadFactor > 0.4 ? 'medium' : 'low',
      balance: factor.workLifeBalance > 0.7 ? 'good' : factor.workLifeBalance > 0.4 ? 'fair' : 'poor',
      satisfaction: factor.jobSatisfaction > 0.7 ? 'high' : factor.jobSatisfaction > 0.4 ? 'medium' : 'low'
    };
    
    if (factor.burnoutRisk > 0.6) {
      knowledgeBase.patterns.highRisk.push(pattern);
    } else if (factor.burnoutRisk > 0.3) {
      knowledgeBase.patterns.moderateRisk.push(pattern);
    } else {
      knowledgeBase.patterns.lowRisk.push(pattern);
    }
  });
  
  // Correlaciones importantes
  knowledgeBase.correlations = {
    stressWorkload: 'Alto estrés generalmente se correlaciona con exceso de carga de trabajo',
    balanceSatisfaction: 'Un buen balance vida-trabajo mejora significativamente la satisfacción laboral',
    supportBurnout: 'El apoyo del equipo es un factor protector crucial contra el burnout',
    autonomyMotivation: 'Mayor autonomía se relaciona con mejor motivación y menor agotamiento',
    recognitionEngagement: 'El reconocimiento regular mejora el compromiso y reduce el burnout'
  };
  
  // Escenarios comunes
  knowledgeBase.commonScenarios = [
    {
      name: 'Perfeccionista Sobrecargado',
      description: 'Alto rendimiento pero con muchas horas extra y alto estrés',
      riskLevel: 'high',
      solution: 'Aprender a delegar, establecer límites y priorizar el autocuidado'
    },
    {
      name: 'Desmotivado por Falta de Reconocimiento',
      description: 'Buen desempeño pero baja satisfacción por falta de reconocimiento',
      riskLevel: 'moderate',
      solution: 'Comunicar logros, buscar feedback y explorar oportunidades de crecimiento'
    },
    {
      name: 'Equilibrado y Satisfecho',
      description: 'Buen balance, apoyo adecuado y satisfacción laboral',
      riskLevel: 'low',
      solution: 'Mantener hábitos actuales y ayudar a otros a lograr equilibrio similar'
    }
  ];
  
  // Estrategias de intervención
  knowledgeBase.interventionStrategies = [
    {
      trigger: 'High stress + High workload',
      strategy: 'Intervención inmediata: Reducir carga, redistribuir tareas, días de descanso'
    },
    {
      trigger: 'Low satisfaction + Low recognition',
      strategy: 'Plan de reconocimiento: Feedback regular, celebrar logros, revisión de compensación'
    },
    {
      trigger: 'Poor work-life balance',
      strategy: 'Implementar políticas flexibles, promover desconexión digital, respetar horarios'
    }
  ];
  
  return knowledgeBase;
}

async function trainBurnoutModel() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('🤖 ENTRENAMIENTO AVANZADO - MODELO DE PREDICCIÓN DE BURNOUT');
  console.log('═══════════════════════════════════════════════════════════════\n');

  try {
    // Obtener datos de empleados
    console.log('📊 Obteniendo datos de la base de datos...');
    const employees = await prisma.employee.findMany({
      include: {
        tasks: true,
        projects: true,
      },
    });

    if (employees.length === 0) {
      console.log('⚠️  No hay datos de empleados. Ejecuta npm run seed primero en el backend.');
      await prisma.$disconnect();
      return;
    }

    console.log(`✅ ${employees.length} empleados encontrados\n`);

    // Generar datos sintéticos para mejor entrenamiento
    console.log('🔄 Generando datos sintéticos y análisis para chatbot...');
    const { syntheticData, allFactors } = generateSyntheticData(employees, 50);
    console.log(`✅ ${syntheticData.length} registros de entrenamiento generados`);
    console.log(`✅ ${allFactors.length} perfiles analizados para knowledge base\n`);

    // Crear knowledge base para chatbot
    console.log('🧠 Creando base de conocimiento para chatbot...');
    const knowledgeBase = createChatbotKnowledgeBase(allFactors);
    console.log(`✅ Knowledge base creada con:`);
    console.log(`   • ${knowledgeBase.patterns.highRisk.length} patrones de alto riesgo`);
    console.log(`   • ${knowledgeBase.patterns.moderateRisk.length} patrones de riesgo moderado`);
    console.log(`   • ${knowledgeBase.patterns.lowRisk.length} patrones de bajo riesgo\n`);

    // Dividir datos
    const { training, validation } = splitData(syntheticData);
    console.log(`📈 Datos de entrenamiento: ${training.length}`);
    console.log(`📊 Datos de validación: ${validation.length}\n`);

    // Crear tensores
    const trainInputs = tf.tensor2d(training.map(d => d.inputs));
    const trainOutputs = tf.tensor2d(training.map(d => [d.output]));
    const valInputs = tf.tensor2d(validation.map(d => d.inputs));
    const valOutputs = tf.tensor2d(validation.map(d => [d.output]));

    console.log('🏗️  Construyendo arquitectura de red neuronal profunda...\n');

    // Crear modelo más complejo y preciso
    const model = tf.sequential({
      layers: [
        // Capa de entrada
        tf.layers.dense({ 
          inputShape: [29], 
          units: 256, 
          activation: 'relu',
          kernelInitializer: 'heNormal',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.001 })
        }),
        tf.layers.batchNormalization(),
        tf.layers.dropout({ rate: 0.35 }),
        
        tf.layers.dense({ 
          units: 128, 
          activation: 'relu',
          kernelInitializer: 'heNormal',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.001 })
        }),
        tf.layers.batchNormalization(),
        tf.layers.dropout({ rate: 0.3 }),
        
        tf.layers.dense({ 
          units: 96, 
          activation: 'relu',
          kernelInitializer: 'heNormal'
        }),
        tf.layers.dropout({ rate: 0.25 }),
        
        tf.layers.dense({ 
          units: 64, 
          activation: 'relu',
          kernelInitializer: 'heNormal'
        }),
        tf.layers.dropout({ rate: 0.2 }),
        
        tf.layers.dense({ 
          units: 32, 
          activation: 'relu'
        }),
        tf.layers.dropout({ rate: 0.15 }),
        
        // Capa de salida
        tf.layers.dense({ 
          units: 1, 
          activation: 'sigmoid'
        }),
      ],
    });

    // Compilar modelo
    const learningRate = 0.0003;
    model.compile({
      optimizer: tf.train.adam(learningRate),
      loss: 'binaryCrossentropy',
      metrics: ['accuracy', 'mse'],
    });

    console.log('📋 Resumen del modelo:\n');
    model.summary();
    console.log('\n');

    // Callbacks personalizados
    let bestValLoss = Infinity;
    let patienceCounter = 0;
    const patience = 20;
    
    const customCallback = {
      onEpochEnd: async (epoch, logs) => {
        const progress = ((epoch + 1) / 300) * 100;
        const bar = '█'.repeat(Math.floor(progress / 2)) + '░'.repeat(50 - Math.floor(progress / 2));
        
        if ((epoch + 1) % 10 === 0 || epoch === 0) {
          console.log(`\n┌─────────────────────────────────────────────────────────────┐`);
          console.log(`│ Época ${(epoch + 1).toString().padEnd(4)} / 300`);
          console.log(`│ [${bar}] ${progress.toFixed(1)}%`);
          console.log(`├─────────────────────────────────────────────────────────────┤`);
          console.log(`│ 📉 Pérdida: ${logs.loss.toFixed(6)} | Val: ${logs.val_loss.toFixed(6)}`);
          console.log(`│ 🎯 Precisión: ${(logs.acc * 100).toFixed(2)}% | Val: ${(logs.val_acc * 100).toFixed(2)}%`);
          console.log(`└─────────────────────────────────────────────────────────────┘`);
        }
        
        // Early stopping
        if (logs.val_loss < bestValLoss) {
          bestValLoss = logs.val_loss;
          patienceCounter = 0;
          console.log(`🌟 ¡Mejor modelo! (Val Loss: ${logs.val_loss.toFixed(6)})`);
        } else {
          patienceCounter++;
          if (patienceCounter >= patience) {
            console.log(`\n⏸️  Early stopping después de ${epoch + 1} épocas`);
            model.stopTraining = true;
          }
        }
      }
    };

    console.log('🚀 Iniciando entrenamiento...\n');

    // Entrenar modelo
    await model.fit(trainInputs, trainOutputs, {
      epochs: 300,
      batchSize: 32,
      validationData: [valInputs, valOutputs],
      shuffle: true,
      callbacks: customCallback,
      verbose: 0,
    });

    console.log('\n✅ Entrenamiento completado\n');

    // Evaluar modelo final
    const evaluation = model.evaluate(valInputs, valOutputs);
    const finalLoss = evaluation[0].dataSync()[0];
    const finalAccuracy = evaluation[1].dataSync()[0];

    console.log('═══════════════════════════════════════════════════════════════');
    console.log('📊 RESULTADOS FINALES');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log(`🎯 Precisión: ${(finalAccuracy * 100).toFixed(2)}%`);
    console.log(`📉 Pérdida: ${finalLoss.toFixed(6)}`);
    console.log(`🧮 Parámetros: ${model.countParams().toLocaleString()}`);
    console.log('═══════════════════════════════════════════════════════════════\n');

    // Guardar modelo - Cambiado a carpeta raíz de ai-models
    console.log('💾 Guardando modelo...');
    const modelsDir = path.join(__dirname, '..');
    
    const modelPath = `file://${modelsDir}/burnout-model`;
    await model.save(modelPath);

    // Guardar metadatos extendidos
    const metadata = {
      version: '3.0.0',
      name: 'HRMind Burnout Prediction Model',
      description: 'Modelo avanzado de predicción de burnout con análisis integral para chatbot',
      trainedAt: new Date().toISOString(),
      datasetSize: syntheticData.length,
      trainingSize: training.length,
      validationSize: validation.length,
      performance: {
        accuracy: finalAccuracy,
        loss: finalLoss,
        confidence: (finalAccuracy * 100).toFixed(2) + '%'
      },
      architecture: {
        inputFeatures: 29,
        layers: model.layers.length,
        totalParams: model.countParams(),
        hiddenLayers: [256, 128, 96, 64, 32],
        activations: ['relu', 'sigmoid'],
        regularization: 'L2 (0.001)',
        dropout: '35%-15% progresivo',
        batchNormalization: true
      },
      features: [
        'performanceScore', 'completedTasksRatio', 'pendingTasksRatio',
        'inProgressTasksRatio', 'projectCount', 'stressLevel', 'workloadFactor',
        'overtimeHours', 'projectComplexity', 'teamSize', 'yearsExperience',
        'trainingHours', 'meetingsPerWeek', 'autonomyLevel', 'supportLevel',
        'workLifeBalance', 'jobSatisfaction', 'recognitionScore',
        'conflictLevel', 'deadlinePressure', 'resourceAvailability',
        'roleClarityScore', 'careerGrowth', 'physicalHealthScore',
        'emotionalIntelligence', 'communicationQuality', 'problemSolvingAbility',
        'adaptabilityScore', 'leadershipQualities'
      ],
      riskLevels: {
        low: { range: '0-30%', color: 'green', emoji: '🟢', action: 'Mantenimiento' },
        moderate: { range: '30-60%', color: 'yellow', emoji: '🟡', action: 'Prevención' },
        high: { range: '60-100%', color: 'red', emoji: '🔴', action: 'Intervención Urgente' }
      },
      chatbotCapabilities: {
        predictions: true,
        recommendations: true,
        insights: true,
        trendAnalysis: true,
        interventionStrategies: true,
        emotionalSupport: true,
        scenarioRecognition: true
      }
    };

    fs.writeFileSync(
      path.join(modelsDir, 'model-metadata.json'),
      JSON.stringify(metadata, null, 2)
    );

    // Guardar knowledge base para chatbot
    fs.writeFileSync(
      path.join(modelsDir, 'chatbot-knowledge-base.json'),
      JSON.stringify(knowledgeBase, null, 2)
    );

    // Guardar ejemplos de recomendaciones
    const sampleRecommendations = {
      highRisk: syntheticData
        .filter(d => d.output > 0.6)
        .slice(0, 10)
        .map(d => ({
          risk: (d.output * 100).toFixed(1) + '%',
          recommendations: d.recommendations.map(r => ({
            priority: r.priority,
            category: r.category,
            title: r.title,
            actions: r.actions
          })),
          insights: d.insights
        })),
      moderateRisk: syntheticData
        .filter(d => d.output > 0.3 && d.output <= 0.6)
        .slice(0, 10)
        .map(d => ({
          risk: (d.output * 100).toFixed(1) + '%',
          recommendations: d.recommendations.map(r => ({
            priority: r.priority,
            category: r.category,
            title: r.title,
            actions: r.actions
          })),
          insights: d.insights
        })),
      lowRisk: syntheticData
        .filter(d => d.output <= 0.3)
        .slice(0, 10)
        .map(d => ({
          risk: (d.output * 100).toFixed(1) + '%',
          recommendations: d.recommendations.map(r => ({
            priority: r.priority,
            category: r.category,
            title: r.title,
            actions: r.actions
          })),
          insights: d.insights
        }))
    };

    fs.writeFileSync(
      path.join(modelsDir, 'sample-recommendations.json'),
      JSON.stringify(sampleRecommendations, null, 2)
    );

    // Crear guía para el chatbot
    const chatbotGuide = {
      title: 'Guía de Uso del Modelo para Chatbot',
      version: '3.0.0',
      overview: 'Este modelo proporciona predicciones precisas de burnout junto con recomendaciones personalizadas.',
      usage: {
        input: 'Array de 29 valores normalizados entre 0 y 1',
        output: 'Probabilidad de burnout (0-1)',
        threshold: {
          low: '< 0.3',
          moderate: '0.3 - 0.6',
          high: '> 0.6'
        }
      },
      chatbotResponses: {
        greeting: 'Hola, soy tu asistente de bienestar laboral.',
        highRisk: '🚨 Detecto señales preocupantes de agotamiento. Es importante que tomes medidas inmediatas.',
        moderateRisk: '⚠️ Veo algunas señales de estrés que debemos atender.',
        lowRisk: '✅ Tu situación parece estable. Excelente trabajo.',
        followUp: '¿Te gustaría que profundicemos en algún área específica?'
      },
      conversationFlow: {
        step1: 'Saludo y establecimiento de confianza',
        step2: 'Evaluación inicial del estado actual',
        step3: 'Análisis de factores específicos',
        step4: 'Presentación de predicción y insights',
        step5: 'Recomendaciones personalizadas',
        step6: 'Plan de acción y seguimiento'
      },
      examples: {
        question1: '¿Cómo me siento hoy?',
        answer1: 'Basándome en tu perfil, noto que [análisis]. Te recomiendo [acción].',
        question2: '¿Estoy en riesgo de burnout?',
        answer2: 'Según el análisis, tu nivel de riesgo es [nivel].',
        question3: '¿Qué puedo hacer para mejorar?',
        answer3: 'He identificado [X] áreas de mejora. Empecemos por [prioridad].'
      },
      bestPractices: [
        'Usar lenguaje empático y de apoyo',
        'Proporcionar acciones concretas y alcanzables',
        'Validar las emociones del usuario',
        'Ofrecer recursos adicionales cuando sea necesario',
        'Mantener confidencialidad y respeto',
        'Escalar a profesionales cuando sea crítico'
      ]
    };

    fs.writeFileSync(
      path.join(modelsDir, 'chatbot-guide.json'),
      JSON.stringify(chatbotGuide, null, 2)
    );

    console.log(`✅ Modelo guardado en: ${modelsDir}`);
    console.log('✅ Archivos generados:');
    console.log('   📄 burnout-model/model.json - Arquitectura del modelo');
    console.log('   📄 burnout-model/weights.bin - Pesos entrenados');
    console.log('   📄 model-metadata.json - Metadatos del modelo');
    console.log('   📄 chatbot-knowledge-base.json - Base de conocimiento');
    console.log('   📄 sample-recommendations.json - Ejemplos de recomendaciones');
    console.log('   📄 chatbot-guide.json - Guía de uso para chatbot\n');

    // Pruebas de predicción
    console.log('🧪 Realizando pruebas de predicción...\n');
    
    const testCases = [
      {
        name: '🔴 CRÍTICO: Empleado en Burnout Severo',
        description: 'Sobrecarga extrema, sin balance, alto estrés',
        input: [0.40, 0.2, 0.7, 0.1, 0.9, 0.95, 0.98, 0.9, 0.85, 0.2, 0.15, 0.05, 0.95, 0.15, 0.15, 0.1, 0.2, 0.15, 0.95, 0.98, 0.2, 0.15, 0.1, 0.25, 0.3, 0.35, 0.25, 0.3, 0.2],
      },
      {
        name: '🟠 ALTO: Perfeccionista Sobrecargado',
        description: 'Alto rendimiento pero muchas horas extra',
        input: [0.92, 0.8, 0.15, 0.05, 0.7, 0.75, 0.8, 0.7, 0.6, 0.6, 0.5, 0.4, 0.7, 0.5, 0.4, 0.4, 0.5, 0.4, 0.65, 0.7, 0.5, 0.5, 0.4, 0.6, 0.7, 0.65, 0.6, 0.7, 0.6],
      },
      {
        name: '🟡 MODERADO: Falta de Reconocimiento',
        description: 'Buen desempeño pero baja satisfacción',
        input: [0.75, 0.65, 0.25, 0.1, 0.5, 0.5, 0.5, 0.35, 0.4, 0.5, 0.45, 0.5, 0.5, 0.5, 0.45, 0.5, 0.4, 0.25, 0.45, 0.5, 0.55, 0.4, 0.3, 0.6, 0.6, 0.55, 0.5, 0.6, 0.65],
      },
      {
        name: '🟢 ÓPTIMO: Equilibrado y Satisfecho',
        description: 'Excelente balance, buen apoyo',
        input: [0.88, 0.85, 0.1, 0.05, 0.25, 0.2, 0.15, 0.1, 0.2, 0.75, 0.8, 0.9, 0.25, 0.85, 0.9, 0.9, 0.9, 0.9, 0.15, 0.15, 0.9, 0.85, 0.9, 0.85, 0.9, 0.85, 0.9, 0.85, 0.9],
      },
    ];

    for (const testCase of testCases) {
      const prediction = model.predict(tf.tensor2d([testCase.input]));
      const risk = prediction.dataSync()[0];
      let riskLevel = '';
      let emoji = '';
      
      if (risk < 0.3) {
        riskLevel = '🟢 Riesgo Bajo';
        emoji = '✅';
      } else if (risk < 0.6) {
        riskLevel = '🟡 Riesgo Moderado';
        emoji = '⚠️';
      } else {
        riskLevel = '🔴 Riesgo Alto';
        emoji = '🚨';
      }
      
      console.log(`${emoji} ${testCase.name}`);
      console.log(`   📝 ${testCase.description}`);
      console.log(`   📊 Predicción: ${(risk * 100).toFixed(2)}% - ${riskLevel}\n`);
      
      prediction.dispose();
    }

    console.log('═══════════════════════════════════════════════════════════════');
    console.log('🎉 ¡ENTRENAMIENTO COMPLETADO EXITOSAMENTE!');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log(`📊 Precisión Final: ${(finalAccuracy * 100).toFixed(2)}%`);
    console.log(`🎯 Nivel de Confianza: ${(finalAccuracy * 100).toFixed(1)}%`);
    console.log(`🧮 Parámetros del Modelo: ${model.countParams().toLocaleString()}`);
    console.log(`📦 Características de Entrada: 29`);
    console.log(`🧠 Capas de Red: ${model.layers.length}`);
    console.log(`💾 Tamaño del Dataset: ${syntheticData.length.toLocaleString()} registros`);
    console.log('═══════════════════════════════════════════════════════════════\n');

    console.log('📱 El modelo está listo para integrarse con el chatbot');
    console.log('🤖 Características del chatbot habilitadas:');
    console.log('   ✅ Predicciones de burnout en tiempo real');
    console.log('   ✅ Recomendaciones personalizadas');
    console.log('   ✅ Análisis de tendencias');
    console.log('   ✅ Estrategias de intervención');
    console.log('   ✅ Reconocimiento de escenarios');
    console.log('   ✅ Soporte emocional contextual\n');

    console.log('🚀 Próximos pasos:');
    console.log('   1. Integrar el modelo en el servicio de predicción');
    console.log('   2. Conectar la knowledge base al chatbot');
    console.log('   3. Implementar las recomendaciones en la UI');
    console.log('   4. Configurar alertas automáticas para alto riesgo');
    console.log('   5. Probar el chatbot con usuarios reales\n');

    // Limpiar memoria
    trainInputs.dispose();
    trainOutputs.dispose();
    valInputs.dispose();
    valOutputs.dispose();
    
    await prisma.$disconnect();
    
    console.log('✅ Recursos liberados correctamente');
    console.log('👋 ¡Hasta pronto!\n');
    
  } catch (error) {
    console.error('\n❌ ERROR DURANTE EL ENTRENAMIENTO\n');
    console.error('═══════════════════════════════════════════════════════════════');
    console.error(error);
    console.error('═══════════════════════════════════════════════════════════════\n');
    await prisma.$disconnect();
    process.exit(1);
  }
}

// Ejecutar entrenamiento
console.log('\n🎬 Iniciando proceso de entrenamiento...\n');
trainBurnoutModel();