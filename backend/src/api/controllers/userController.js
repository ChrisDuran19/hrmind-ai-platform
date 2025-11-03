// src/api/controllers/userController.js
import { asyncHandler, NotFoundError, ValidationError } from '../middlewares/errorHandler.js';

export const getUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const user = await prisma.user.findUnique({
    where: { id }
  });
  
  if (!user) {
    throw new NotFoundError('Usuario');
  }
  
  res.json({ data: user });
});

export const createUser = asyncHandler(async (req, res) => {
  const { email, name } = req.body;
  
  // El error de Prisma P2002 será capturado automáticamente
  const user = await prisma.user.create({
    data: { email, name }
  });
  
  res.status(201).json({ 
    message: 'Usuario creado exitosamente',
    data: user 
  });
});