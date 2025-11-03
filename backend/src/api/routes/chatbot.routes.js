import { Router } from 'express';
import { generateChatbotResponse } from '../../services/chatbot.service.js';

const router = Router();

console.log('🔷 Cargando rutas de chatbot...');

// POST /api/chatbot/message - Procesar mensaje del chatbot
router.post('/message', async (req, res) => {
  try {
    const {
      message,
      professionalId,
      professionalType,
      specialty,
      context
    } = req.body;

    console.log('💬 POST /api/chatbot/message');
    console.log('📋 Mensaje:', message);
    console.log('👤 Profesional:', professionalId, specialty);

    if (!message || !professionalId) {
      return res.status(400).json({
        success: false,
        error: 'Mensaje y professionalId son requeridos'
      });
    }

    // Generar respuesta del chatbot con IA
    const response = await generateChatbotResponse({
      message,
      professionalId,
      professionalType,
      specialty,
      context
    });

    console.log('✅ Respuesta generada');

    res.json({
      success: true,
      response: response.text,
      suggestions: response.suggestions || [],
      intent: response.intent
    });

  } catch (error) {
    console.error('❌ Error en chatbot:', error);
    res.status(500).json({
      success: false,
      error: 'Error procesando mensaje',
      message: error.message
    });
  }
});

// GET /api/chatbot/suggestions/:professionalId - Obtener sugerencias
router.get('/suggestions/:professionalId', async (req, res) => {
  try {
    const { professionalId } = req.params;

    const suggestions = await getChatbotSuggestions(professionalId);

    res.json({
      success: true,
      suggestions
    });

  } catch (error) {
    console.error('❌ Error obteniendo sugerencias:', error);
    res.status(500).json({
      success: false,
      error: 'Error obteniendo sugerencias'
    });
  }
});

console.log('✅ Rutas de chatbot cargadas');

export default router;