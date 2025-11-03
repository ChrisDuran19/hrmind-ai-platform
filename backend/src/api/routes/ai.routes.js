import express from 'express';

const router = express.Router();

router.post('/chat', (req, res) => {
  res.json({ 
    message: 'Soy tu asistente de RRHH con IA. ¿En qué puedo ayudarte?',
    suggestions: ['Crear evaluación', 'Analizar clima', 'Generar reporte']
  });
});

router.post('/generate-questions', (req, res) => {
  res.json({ questions: ['Pregunta 1', 'Pregunta 2'] });
});

export default router;
