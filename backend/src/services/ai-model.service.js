import { PrismaClient } from '@prisma/client';
import * as tf from '@tensorflow/tfjs-node'; // npm install @tensorflow/tfjs-node
import natural from 'natural'; // npm install natural
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Inicializar procesador de lenguaje natural
const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;
const TfIdf = natural.TfIdf;

/**
 * Clase para el Modelo de IA Personalizado
 */
class CustomAIModel {
  constructor() {
    this.model = null;
    this.vocabulary = new Map();
    this.maxSequenceLength = 100;
    this.embeddingDim = 128;
    this.isLoaded = false;
  }

  /**
   * Entrenar el modelo con datos personalizados
   */
  async train(trainingData) {
    console.log('🤖 Iniciando entrenamiento del modelo de IA...');

    try {
      // Preparar datos de entrenamiento
      const { inputs, outputs } = this.preprocessTrainingData(trainingData);

      // Crear modelo de red neuronal
      this.model = tf.sequential({
        layers: [
          tf.layers.embedding({
            inputDim: this.vocabulary.size,
            outputDim: this.embeddingDim,
            inputLength: this.maxSequenceLength
          }),
          tf.layers.lstm({
            units: 128,
            returnSequences: true
          }),
          tf.layers.dropout({ rate: 0.3 }),
          tf.layers.lstm({
            units: 64
          }),
          tf.layers.dropout({ rate: 0.3 }),
          tf.layers.dense({
            units: 32,
            activation: 'relu'
          }),
          tf.layers.dense({
            units: outputs.shape[1],
            activation: 'softmax'
          })
        ]
      });

      // Compilar modelo
      this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
      });

      // Entrenar
      await this.model.fit(inputs, outputs, {
        epochs: 50,
        batchSize: 32,
        validationSplit: 0.2,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`Época ${epoch + 1}: loss = ${logs.loss.toFixed(4)}, accuracy = ${logs.acc.toFixed(4)}`);
          }
        }
      });

      this.isLoaded = true;
      console.log('✅ Modelo entrenado exitosamente');

      // Guardar modelo
      await this.saveModel();

    } catch (error) {
      console.error('❌ Error entrenando modelo:', error);
      throw error;
    }
  }

  /**
   * Preprocesar datos de entrenamiento
   */
  preprocessTrainingData(trainingData) {
    const texts = [];
    const labels = [];

    // Extraer textos y etiquetas
    trainingData.forEach(item => {
      texts.push(item.input);
      labels.push(item.intent);
    });

    // Tokenizar y crear vocabulario
    texts.forEach(text => {
      const tokens = this.tokenize(text);
      tokens.forEach(token => {
        if (!this.vocabulary.has(token)) {
          this.vocabulary.set(token, this.vocabulary.size + 1);
        }
      });
    });

    // Convertir textos a secuencias numéricas
    const sequences = texts.map(text => this.textToSequence(text));
    
    // Padding
    const paddedSequences = this.padSequences(sequences);

    // Convertir a tensores
    const inputs = tf.tensor2d(paddedSequences);

    // One-hot encoding de etiquetas
    const uniqueLabels = [...new Set(labels)];
    const labelMap = new Map(uniqueLabels.map((label, idx) => [label, idx]));
    const numericLabels = labels.map(label => labelMap.get(label));
    const outputs = tf.oneHot(tf.tensor1d(numericLabels, 'int32'), uniqueLabels.length);

    return { inputs, outputs };
  }

  /**
   * Tokenizar texto
   */
  tokenize(text) {
    return tokenizer.tokenize(text.toLowerCase())
      .map(token => stemmer.stem(token));
  }

  /**
   * Convertir texto a secuencia numérica
   */
  textToSequence(text) {
    const tokens = this.tokenize(text);
    return tokens.map(token => this.vocabulary.get(token) || 0);
  }

  /**
   * Aplicar padding a secuencias
   */
  padSequences(sequences) {
    return sequences.map(seq => {
      if (seq.length > this.maxSequenceLength) {
        return seq.slice(0, this.maxSequenceLength);
      }
      return [...seq, ...Array(this.maxSequenceLength - seq.length).fill(0)];
    });
  }

  /**
   * Generar respuesta usando el modelo entrenado
   */
  async generateResponse(message, professionalContext) {
    try {
      if (!this.isLoaded) {
        await this.loadModel();
      }

      // Preprocesar mensaje
      const sequence = this.textToSequence(message);
      const paddedSequence = this.padSequences([sequence]);
      const inputTensor = tf.tensor2d(paddedSequence);

      // Predecir
      const prediction = this.model.predict(inputTensor);
      const predictionData = await prediction.data();

      // Obtener intención con mayor probabilidad
      const maxProbIndex = predictionData.indexOf(Math.max(...predictionData));
      const confidence = predictionData[maxProbIndex];

      // Generar respuesta personalizada según contexto
      const response = this.generateContextualResponse(
        message,
        maxProbIndex,
        professionalContext,
        confidence
      );

      // Limpiar tensores
      inputTensor.dispose();
      prediction.dispose();

      return {
        text: response,
        confidence: confidence,
        intent: this.getIntentName(maxProbIndex)
      };

    } catch (error) {
      console.error('Error generando respuesta:', error);
      throw error;
    }
  }

  /**
   * Generar respuesta contextual
   */
  generateContextualResponse(message, intentIndex, context, confidence) {
    const { professional } = context;
    const intentName = this.getIntentName(intentIndex);

    // Templates de respuesta por intención
    const templates = {
      greeting: `¡Hola! Soy el asistente virtual de ${professional.name}, especialista en ${professional.specialty}. ¿En qué puedo ayudarte hoy?`,
      
      pricing: `La tarifa de consulta con ${professional.name} es de $${professional.price.toLocaleString('es-CO')} COP por sesión de 60 minutos. Esta incluye evaluación completa, plan de trabajo personalizado y seguimiento. ¿Te gustaría conocer más detalles o agendar una cita?`,
      
      booking: `Para agendar una consulta con ${professional.name}, puedes:\n\n1. Seleccionar una fecha y hora disponible\n2. Elegir tu plataforma preferida (Meet, Zoom o Teams)\n3. Confirmar tu reserva\n\n${professional.name} tiene ${professional.experience} años de experiencia y una satisfacción del ${professional.satisfaction}%. ¿Quieres ver los horarios disponibles?`,
      
      credentials: `${professional.name} cuenta con:\n\n✅ ${professional.experience} años de experiencia en ${professional.specialty}\n✅ Certificaciones: ${professional.certifications.join(', ')}\n✅ Especialidades: ${professional.specialties.join(', ')}\n✅ ${professional.totalSessions} sesiones realizadas\n✅ ${professional.satisfaction}% de satisfacción\n\n¿Quieres saber más sobre su enfoque de trabajo?`,
      
      mental_health: this.getMentalHealthResponse(message, professional),
      
      legal: this.getLegalResponse(message, professional),
      
      general: `Como especialista en ${professional.specialty}, ${professional.name} puede ayudarte con: ${professional.specialties.slice(0, 3).join(', ')}. ¿Sobre qué tema específico te gustaría conversar?`
    };

    return templates[intentName] || templates.general;
  }

  /**
   * Respuesta especializada en salud mental
   */
  getMentalHealthResponse(message, professional) {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('burnout')) {
      return `El síndrome de burnout es una preocupación seria. ${professional.name}, con ${professional.experience} años de experiencia en ${professional.specialty}, puede ayudarte mediante:\n\n🧠 Evaluación completa del nivel de agotamiento\n💪 Estrategias de afrontamiento personalizadas\n🎯 Plan de recuperación y prevención\n🌱 Técnicas de mindfulness y autocuidado\n\n¿Te gustaría agendar una evaluación inicial?`;
    }

    if (lowerMessage.includes('estrés') || lowerMessage.includes('ansiedad')) {
      return `El manejo del estrés laboral requiere un enfoque integral. ${professional.name} utiliza técnicas basadas en evidencia como:\n\n✨ Terapia Cognitivo-Conductual (TCC)\n✨ Mindfulness y relajación\n✨ Gestión emocional\n✨ Estrategias de afrontamiento\n\nCon una tasa de satisfacción del ${professional.satisfaction}%, ${professional.name} ha ayudado a cientos de profesionales. ¿Quieres comenzar tu proceso?`;
    }

    return `${professional.name} está especializado en ${professional.specialties.join(', ')}. Con su experiencia, puede brindarte el apoyo que necesitas. ¿Te gustaría agendar una consulta?`;
  }

  /**
   * Respuesta especializada en derecho
   */
  getLegalResponse(message, professional) {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('contrato')) {
      return `${professional.name}, con ${professional.experience} años en derecho laboral, puede asesorarte en:\n\n📄 Elaboración de contratos laborales\n📄 Revisión y modificación de contratos\n📄 Contratos especiales (término fijo, indefinido, obra)\n📄 Cláusulas de protección\n\nCada tipo de contrato tiene implicaciones legales específicas. ¿Necesitas revisar un contrato en particular?`;
    }

    if (lowerMessage.includes('despido') || lowerMessage.includes('terminación')) {
      return `Los procesos de terminación laboral requieren asesoría legal experta. ${professional.name} puede ayudarte con:\n\n⚖️ Análisis de justa causa\n💰 Cálculo de indemnizaciones\n📋 Liquidación de prestaciones\n🛡️ Protección de derechos\n\n${professional.name} ha manejado más de ${professional.totalSessions} casos exitosamente. ¿Quieres agendar una asesoría?`;
    }

    return `En temas de derecho laboral, ${professional.name} se especializa en: ${professional.specialties.join(', ')}. ¿Sobre cuál aspecto legal necesitas orientación?`;
  }

  /**
   * Obtener nombre de intención por índice
   */
  getIntentName(index) {
    const intents = ['greeting', 'pricing', 'booking', 'credentials', 'mental_health', 'legal', 'general'];
    return intents[index] || 'general';
  }

  /**
   * Guardar modelo entrenado
   */
  async saveModel() {
    try {
      const modelPath = path.join(process.cwd(), 'ai-models', 'chatbot-model');
      await this.model.save(`file://${modelPath}`);
      
      // Guardar vocabulario
      const vocabPath = path.join(process.cwd(), 'ai-models', 'vocabulary.json');
      fs.writeFileSync(vocabPath, JSON.stringify([...this.vocabulary]));
      
      console.log('✅ Modelo guardado exitosamente');
    } catch (error) {
      console.error('❌ Error guardando modelo:', error);
    }
  }

  /**
   * Cargar modelo guardado
   */
  async loadModel() {
    try {
      const modelPath = path.join(process.cwd(), 'ai-models', 'chatbot-model', 'model.json');
      
      if (fs.existsSync(modelPath)) {
        this.model = await tf.loadLayersModel(`file://${modelPath}`);
        
        // Cargar vocabulario
        const vocabPath = path.join(process.cwd(), 'ai-models', 'vocabulary.json');
        const vocabData = JSON.parse(fs.readFileSync(vocabPath, 'utf-8'));
        this.vocabulary = new Map(vocabData);
        
        this.isLoaded = true;
        console.log('✅ Modelo cargado exitosamente');
      } else {
        console.log('⚠️ No se encontró modelo guardado, usando respuestas predefinidas');
      }
    } catch (error) {
      console.error('❌ Error cargando modelo:', error);
      this.isLoaded = false;
    }
  }
}

// Instancia única del modelo
const aiModel = new CustomAIModel();

export { aiModel, CustomAIModel };