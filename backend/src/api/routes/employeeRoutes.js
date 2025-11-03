import { Router } from 'express';
import {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
  exportEmployees
} from '../controllers/employeeController.js';
import { authenticate } from '../middlewares/auth.js';
import { validateSchema } from '../middlewares/errorHandler.js';
import Joi from 'joi';

const router = Router();

// Validation schemas
const createEmployeeSchema = Joi.object({
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().optional().allow(null, ''),
  role: Joi.string().required(),
  department: Joi.string().required(),
  location: Joi.string().optional().allow(null, ''),
  joinDate: Joi.date().optional(),
  status: Joi.string().valid('ACTIVE', 'VACATION', 'INACTIVE').optional(),
  companyId: Joi.string().required()
});

const updateEmployeeSchema = Joi.object({
  firstName: Joi.string().optional(),
  lastName: Joi.string().optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().optional().allow(null, ''),
  role: Joi.string().optional(),
  department: Joi.string().optional(),
  location: Joi.string().optional().allow(null, ''),
  status: Joi.string().valid('ACTIVE', 'VACATION', 'INACTIVE', 'TERMINATED').optional(),
  performance: Joi.number().min(0).max(100).optional(),
  projects: Joi.number().min(0).optional(),
  tasksCompleted: Joi.number().min(0).optional()
});

// Routes
router.get('/stats', authenticate, getEmployeeStats);
router.get('/export', authenticate, exportEmployees);
router.get('/', authenticate, getAllEmployees);
router.get('/:id', authenticate, getEmployeeById);
router.post('/', authenticate, validateSchema(createEmployeeSchema), createEmployee);
router.put('/:id', authenticate, validateSchema(updateEmployeeSchema), updateEmployee);
router.delete('/:id', authenticate, deleteEmployee);

export default router;