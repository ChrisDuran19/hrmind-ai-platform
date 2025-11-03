import { PrismaClient } from '@prisma/client';
import { aiModel } from './ai-model.service.js';

const prisma = new PrismaClient();

/**
 * Generar respuesta del chatbot usando TU modelo de IA personalizado
 */
export async function generateChatbotResponse({ message, professionalId, professionalType, specialty, context }) {
  try {
    // Obtener información del profesional
    const professional = await prisma.professional.findUnique({
      where: { id: professionalId },
      include: {
        reviews: {
          where: { isPublished: true },
          take: 5,
          orderBy: { rating: 'desc' }
        }
      }
    });

    if (!professional) {
      throw new Error('Profesional no encontrado');
    }

    // Preparar contexto para el modelo
    const professionalContext = {
      professional: {
        id: professional.id,
        name: `${professional.firstName} ${professional.lastName}`,
        type: professionalType,
        specialty: professional.specialty,
        experience: professional.experience,
        specialties: JSON.parse(professional.specialties || '[]'),
        certifications: JSON.parse(professional.certifications || '[]'),
        price: professional.price,
        rating: professional.rating,
        reviewCount: professional.reviewCount,
        totalSessions: professional.totalSessions,
        satisfaction: professional.satisfaction,
        languages: JSON.parse(professional.languages || '[]'),
        availability: professional.availability,
        description: professional.description
      }
    };

    // USAR TU MODELO DE IA PERSONALIZADO
    const aiResponse = await aiModel.generateResponse(message, professionalContext);

    // Detectar intención
    const intent = aiResponse.intent || detectIntent(message);

    // Generar sugerencias
    const suggestions = generateSuggestions(intent, professionalType);

    // Guardar mensaje en historial (opcional)
    await saveChatMessage({
      sessionId: context.sessionId || 'default',
      professionalId,
      userId: context.userId || null,
      message,
      sender: 'user',
      intent
    });

    await saveChatMessage({
      sessionId: context.sessionId || 'default',
      professionalId,
      userId: context.userId || null,
      message: aiResponse.text,
      sender: 'bot',
      intent
    });

    return {
      text: aiResponse.text,
      suggestions,
      intent,
      confidence: aiResponse.confidence
    };

  } catch (error) {
    console.error('Error generando respuesta:', error);
    
    // Fallback
    return {
      text: generateFallbackResponse(message, { professionalType, specialty, context }),
      suggestions: getDefaultSuggestions(professionalType),
      intent: 'general',
      confidence: 0.5
    };
  }
}

/**
 * Detectar intención básica (fallback si el modelo no está disponible)
 */
function detectIntent(message) {
  const lowerMessage = message.toLowerCase();

  const intents = {
    pricing: ['precio', 'costo', 'tarifa', 'cuánto', 'cobrar', 'pagar'],
    booking: ['agendar', 'reservar', 'cita', 'consulta', 'sesión'],
    credentials: ['experiencia', 'certificación', 'años', 'trayectoria'],
    availability: ['horario', 'disponibilidad', 'cuándo'],
    mental_health: ['burnout', 'agotamiento', 'estrés', 'ansiedad'],
    legal: ['contrato', 'despido', 'legal', 'liquidación'],
    services: ['ayuda', 'qué hace', 'servicios'],
    greeting: ['hola', 'buenos días', 'buenas tardes']
  };

  for (const [intent, keywords] of Object.entries(intents)) {
    if (keywords.some(keyword => lowerMessage.includes(keyword))) {
      return intent;
    }
  }

  return 'general';
}

/**
 * Generar sugerencias
 */
function generateSuggestions(intent, professionalType) {
  const suggestions = {
    pricing: [
      '¿Incluye evaluación inicial?',
      '¿Hay paquetes?',
      'Formas de pago'
    ],
    booking: [
      'Ver disponibilidad',
      'Duración de sesión',
      'Confirmar reserva'
    ],
    credentials: [
      'Especialidades',
      'Certificaciones',
      'Experiencia'
    ],
    mental_health: [
      'Síntomas de burnout',
      'Técnicas de manejo',
      'Agendar evaluación'
    ],
    legal: [
      'Tipos de contratos',
      'Proceso de liquidación',
      'Asesoría legal'
    ],
    general: professionalType === 'PSYCHOLOGY' ? [
      'Manejo de estrés',
      'Agendar consulta',
      'Servicios'
    ] : [
      'Contratos laborales',
      'Agendar asesoría',
      'Servicios'
    ]
  };

  return suggestions[intent] || suggestions.general;
}

/**
 * Generar respuesta de fallback sin IA
 */
function generateFallbackResponse(message, { professionalType, specialty, context }) {
  const lowerMessage = message.toLowerCase();
  
  // Saludos
  if (lowerMessage.includes('hola') || lowerMessage.includes('buenos')) {
    return `¡Hola! 👋 Soy el asistente virtual de tu especialista en ${specialty}. Estoy aquí para ayudarte con cualquier consulta. ¿En qué puedo asistirte hoy?`;
  }

  // Agradecimientos
  if (lowerMessage.includes('gracias')) {
    return `¡Con gusto! 😊 Si tienes más preguntas o deseas agendar una consulta, no dudes en decírmelo. Estoy aquí para ayudarte.`;
  }

  // Precio
  if (lowerMessage.includes('precio') || lowerMessage.includes('costo') || lowerMessage.includes('tarifa')) {
    return `La tarifa por consulta es de **$${context.experience ? (context.experience * 5000 + 50000).toLocaleString('es-CO') : '75,000'} COP** por sesión de 60 minutos.

Incluye:
✅ Evaluación completa
✅ Plan de acción personalizado
✅ Material de apoyo
✅ Seguimiento post-consulta

¿Te gustaría agendar una cita?`;
  }

  // Agendar
  if (lowerMessage.includes('agendar') || lowerMessage.includes('reservar') || lowerMessage.includes('cita')) {
    return `¡Excelente! Para agendar tu consulta puedes:

1️⃣ Hacer clic en el botón "Reservar" en mi perfil
2️⃣ Seleccionar fecha y hora que te convenga
3️⃣ Elegir la plataforma (Google Meet, Zoom o Teams)

Tengo disponibilidad de lunes a viernes de 8:00 AM a 6:00 PM. ¿Te gustaría ver los horarios disponibles?`;
  }

  // Experiencia
  if (lowerMessage.includes('experiencia') || lowerMessage.includes('trayectoria')) {
    return `Cuento con **${context.experience || 10} años de experiencia** en ${specialty}.

${professionalType === 'PSYCHOLOGY' ? 
  `He trabajado con más de ${context.experience ? context.experience * 80 : 800} pacientes, ayudándolos con temas de bienestar laboral, manejo del estrés y desarrollo personal.` :
  `He asesorado a más de ${context.experience ? context.experience * 60 : 600} empresas en temas de derecho laboral, contratos y cumplimiento normativo.`
}

¿Quieres conocer más sobre mi enfoque de trabajo?`;
  }

  // Respuestas específicas por tipo
  if (professionalType === 'PSYCHOLOGY') {
    if (lowerMessage.includes('burnout') || lowerMessage.includes('agotamiento')) {
      return `El **burnout** es un síndrome de agotamiento profesional cada vez más común. Los síntomas incluyen:

⚠️ Agotamiento emocional y físico constante
⚠️ Despersonalización en el trabajo
⚠️ Sensación de baja realización personal
⚠️ Irritabilidad y cambios de humor
⚠️ Dificultad para concentrarse

Si te identificas con estos síntomas, te recomiendo una evaluación completa. ¿Te gustaría agendar una consulta para analizar tu caso?`;
    }

    if (lowerMessage.includes('estrés') || lowerMessage.includes('ansiedad')) {
      return `El estrés laboral crónico puede afectar significativamente tu bienestar. Trabajo con técnicas efectivas como:

🧘 **Mindfulness** y técnicas de relajación
🧠 **Terapia Cognitivo-Conductual** (TCC)
📊 Estrategias de **gestión del tiempo**
💪 Desarrollo de **resiliencia**

Mi enfoque es práctico y orientado a resultados. ¿Quieres que conversemos sobre tu situación específica?`;
    }
  }

  if (professionalType === 'LAW') {
    if (lowerMessage.includes('contrato')) {
      return `En **derecho laboral colombiano** existen varios tipos de contratos:

📄 **Término indefinido** - Estabilidad laboral
📄 **Término fijo** - Duración específica
📄 **Por obra o labor** - Proyecto determinado
📄 **Prestación de servicios** - Independiente

Cada uno tiene implicaciones legales diferentes en prestaciones, estabilidad y terminación. ¿Necesitas asesoría sobre algún contrato específico?`;
    }

    if (lowerMessage.includes('despido') || lowerMessage.includes('terminación')) {
      return `Los procesos de **terminación laboral** requieren cumplir el debido proceso legal:

⚖️ Determinar si existe justa causa
💰 Calcular indemnizaciones correctamente
📋 Liquidar prestaciones sociales
🛡️ Respetar protecciones especiales

El manejo incorrecto puede generar demandas costosas. ¿Necesitas asesoría sobre un caso específico de terminación?`;
    }

    if (lowerMessage.includes('nómina') || lowerMessage.includes('prestaciones')) {
      return `La **gestión de nómina** debe incluir todos los componentes legales:

💵 Salario base y recargos
🎁 Prestaciones sociales (prima, cesantías)
🏥 Aportes a seguridad social
📚 Aportes parafiscales (SENA, ICBF, Caja)
🏖️ Vacaciones y compensaciones

El incumplimiento genera sanciones. ¿Tienes dudas sobre algún componente específico?`;
    }
  }

  // Respuesta general
  return `Gracias por tu consulta. Como especialista en **${specialty}**, puedo ayudarte con:

${professionalType === 'PSYCHOLOGY' ? 
  `• Evaluación y manejo del estrés laboral
- Prevención del burnout
- Mejora del clima organizacional
- Desarrollo de habilidades de afrontamiento
- Coaching ejecutivo y liderazgo` :
  `• Elaboración y revisión de contratos
- Asesoría en procesos de terminación
- Gestión de nómina y prestaciones
- Compliance laboral
- Resolución de conflictos laborales`
}

¿Sobre cuál de estos temas te gustaría más información? O si lo prefieres, podemos agendar una consulta personalizada.`;
}

/**
 * Obtener sugerencias por defecto según tipo de profesional
 */
function getDefaultSuggestions(professionalType) {
  if (professionalType === 'PSYCHOLOGY') {
    return [
      '¿Cómo identificar burnout?',
      'Quiero mejorar mi bienestar laboral',
      '¿Cuál es tu enfoque terapéutico?',
      'Agendar una consulta'
    ];
  }

  if (professionalType === 'LAW') {
    return [
      '¿Ayudas con contratos laborales?',
      'Tengo dudas sobre liquidación',
      '¿Qué incluye tu asesoría?',
      'Agendar una consulta'
    ];
  }

  return [
    'Cuéntame sobre tus servicios',
    '¿Cuál es tu experiencia?',
    '¿Cuánto cuesta una consulta?',
    'Quiero agendar una cita'
  ];
}

/**
 * Obtener historial de conversaciones
 */
export async function getChatHistory(sessionId, professionalId) {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: {
        sessionId,
        professionalId
      },
      orderBy: {
        createdAt: 'asc'
      },
      take: 50 // Últimos 50 mensajes
    });

    return messages;
  } catch (error) {
    console.error('Error obteniendo historial:', error);
    return [];
  }
}

/**
 * Guardar mensaje en el historial
 */
export async function saveChatMessage({ sessionId, professionalId, userId, message, sender, intent, metadata }) {
  try {
    const chatMessage = await prisma.chatMessage.create({
      data: {
        sessionId,
        professionalId,
        userId,
        message,
        sender,
        intent,
        metadata: metadata || {}
      }
    });

    console.log('✅ Mensaje guardado en BD:', chatMessage.id);
    return chatMessage;
  } catch (error) {
    console.error('❌ Error guardando mensaje:', error);
    throw error;
  }
}

/**
 * Analizar sentimiento del mensaje (opcional)
 */
export function analyzeSentiment(message) {
  const positiveWords = ['gracias', 'excelente', 'genial', 'perfecto', 'ayuda', 'bien', 'bueno'];
  const negativeWords = ['mal', 'problema', 'ayuda', 'urgente', 'grave', 'preocupado', 'estrés'];
  
  const lowerMessage = message.toLowerCase();
  
  let sentiment = 'neutral';
  
  if (positiveWords.some(word => lowerMessage.includes(word))) {
    sentiment = 'positive';
  } else if (negativeWords.some(word => lowerMessage.includes(word))) {
    sentiment = 'negative';
  }
  
  return sentiment;
}