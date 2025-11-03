// src/api/routes/userRoutes.js
import { Router } from 'express';
import Joi from 'joi';
import { validateSchema, asyncHandler } from '../middlewares/errorHandler.js';
import { createUser } from '../controllers/userController.js';

const router = Router();

const createUserSchema = Joi.object({
  email: Joi.string().email().required(),
  name: Joi.string().min(2).max(100).required(),
  age: Joi.number().integer().min(18).optional()
});

router.post(
  '/users',
  validateSchema(createUserSchema),
  createUser
);

export default router;