import { Router } from 'express';
import {
  predictBurnout,
  predictBurnoutBatch,
  getBurnoutHistory,
  getBurnoutStats,
  getModelInfo,
  checkPredictionHealth
} from '../controllers/predictionController.js';
import { authenticate } from '../middlewares/auth.js'; // Asume que tienes middleware de autenticación
import { validateSchema } from '../middlewares/errorHandler.js';
import Joi from 'joi';

const router = Router();

// Schemas de validación
const burnoutPredictionSchema = Joi.object({
  employeeId: Joi.string().required(),
  workload: Joi.number().min(0).max(1).required(),
  stress: Joi.number().min(0).max(1).required(),
  workHours: Joi.number().min(0).max(1).required(),
  satisfaction: Joi.number().min(0).max(1).required(),
  workLifeBalance: Joi.number().min(0).max(1).required(),
  managerSupport: Joi.number().min(0).max(1).required(),
  teamSupport: Joi.number().min(0).max(1).required(),
  autonomy: Joi.number().min(0).max(1).required(),
  growth: Joi.number().min(0).max(1).required(),
  recognition: Joi.number().min(0).max(1).required(),
  tenure: Joi.number().min(0).max(1).required(),
  overtime: Joi.number().min(0).max(1).required(),
  vacationUsed: Joi.number().min(0).max(1).required(),
  sleepQuality: Joi.number().min(0).max(1).required(),
  physicalSymptoms: Joi.number().min(0).max(1).required()
});

const batchPredictionSchema = Joi.object({
  employees: Joi.array().items(burnoutPredictionSchema).min(1).max(100).required()
});

// Rutas públicas (o con autenticación ligera)
router.get('/health', checkPredictionHealth);
router.get('/model/info', getModelInfo);

// Rutas protegidas (requieren autenticación)
router.post(
  '/burnout',
  authenticate,
  validateSchema(burnoutPredictionSchema),
  predictBurnout
);

router.post(
  '/burnout/batch',
  authenticate,
  validateSchema(batchPredictionSchema),
  predictBurnoutBatch
);

router.get(
  '/burnout/history/:employeeId',
  authenticate,
  getBurnoutHistory
);

router.get(
  '/burnout/stats',
  authenticate,
  getBurnoutStats
);

export default router;