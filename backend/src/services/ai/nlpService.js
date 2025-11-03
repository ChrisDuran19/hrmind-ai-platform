import OpenAI from 'openai';
import { Anthropic } from '@anthropic-ai/sdk';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export class NLPService {
  /**
   * Analiza respuestas de evaluaciones psicológicas
   */
  async analyzeEvaluationResponses(responses) {
    const prompt = `Analiza las siguientes respuestas de evaluación psicológica y proporciona:
    1. Perfil de personalidad (Big Five)
    2. Indicadores de riesgo
    3. Recomendaciones para el puesto

    Respuestas: ${JSON.stringify(responses)}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    return completion.choices[0].message.content;
  }

  /**
   * Análisis de sentimiento en feedback
   */
  async analyzeSentiment(text) {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: `Analiza el sentimiento del siguiente texto de clima laboral. 
        Responde en JSON con: sentiment (positive/negative/neutral), score (0-1), key_themes (array).
        
        Texto: "${text}"`
      }]
    });

    return JSON.parse(message.content[0].text);
  }

  /**
   * Generación de preguntas de entrevista con IA
   */
  async generateInterviewQuestions(jobDescription, competencies) {
    const prompt = `Genera 10 preguntas de entrevista basadas en:
    Descripción del puesto: ${jobDescription}
    Competencias clave: ${competencies.join(', ')}
    
    Las preguntas deben evaluar: habilidades técnicas, soft skills, y fit cultural.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [{ role: "user", content: prompt }],
    });

    return completion.choices[0].message.content;
  }
}

export default new NLPService();
