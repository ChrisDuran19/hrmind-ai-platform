// backend/src/routes/evaluations.js
import { Router } from 'express';
import {
  getEvaluations,
  getEvaluationById,
  createEvaluation,
  updateEvaluation,
  deleteEvaluation,
  getEvaluationStats,
  exportEvaluations
} from '../controllers/evaluationController.js';
import { authenticate } from '../middlewares/auth.js';
import { validateSchema } from '../middlewares/errorHandler.js';
import Joi from 'joi';

const router = Router();

// Validation schemas
const createEvaluationSchema = Joi.object({
  userId: Joi.string().required(),
  companyId: Joi.string().required(),
  type: Joi.string().valid('PERSONALITY', 'TECHNICAL', 'CULTURAL_FIT', 'PERFORMANCE').required(),
  dueDate: Joi.date().optional().allow(null, '')
});

const updateEvaluationSchema = Joi.object({
  status: Joi.string().valid('PENDING', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED').optional(),
  responses: Joi.object().optional(),
  score: Joi.number().min(0).max(100).optional().allow(null),
  aiAnalysis: Joi.object().optional().allow(null)
});

// Routes
router.get('/stats', authenticate, getEvaluationStats);
router.get('/export', authenticate, exportEvaluations);
router.get('/', authenticate, getEvaluations);
router.get('/:id', authenticate, getEvaluationById);
router.post('/', authenticate, validateSchema(createEvaluationSchema), createEvaluation);
router.put('/:id', authenticate, validateSchema(updateEvaluationSchema), updateEvaluation);
router.delete('/:id', authenticate, deleteEvaluation);

export default router;