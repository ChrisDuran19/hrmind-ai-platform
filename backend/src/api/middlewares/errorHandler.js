import { logger } from '../../utils/logger.js';

/**
 * Clase para errores personalizados de la aplicación
 */
export class AppError extends Error {
  constructor(message, statusCode, isOperational = true, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Errores específicos de la aplicación
 */
export class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, 400, true, details);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'No autenticado') {
    super(message, 401, true);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'No autorizado') {
    super(message, 403, true);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Recurso') {
    super(`${resource} no encontrado`, 404, true);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message) {
    super(message, 409, true);
    this.name = 'ConflictError';
  }
}

export class DatabaseError extends AppError {
  constructor(message = 'Error de base de datos') {
    super(message, 500, false);
    this.name = 'DatabaseError';
  }
}

/**
 * Determina si el error es operacional o de programación
 */
const isOperationalError = (error) => {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
};

/**
 * Formatea errores de Prisma
 */
const handlePrismaError = (error) => {
  switch (error.code) {
    case 'P2002':
      return new ConflictError(
        `El valor ya existe. Campo: ${error.meta?.target?.[0] || 'desconocido'}`
      );
    case 'P2025':
      return new NotFoundError('Registro');
    case 'P2003':
      return new ValidationError('Violación de restricción de clave foránea');
    case 'P2011':
      return new ValidationError('Restricción de nulidad violada');
    case 'P2014':
      return new ValidationError('Relación requerida no encontrada');
    default:
      return new DatabaseError('Error en la base de datos');
  }
};

/**
 * Formatea errores de validación de Joi/Zod
 */
const handleValidationError = (error) => {
  const details = error.details?.map(detail => ({
    field: detail.path?.join('.'),
    message: detail.message
  })) || [];
  
  return new ValidationError('Error de validación', details);
};

/**
 * Formatea errores de JWT
 */
const handleJWTError = (error) => {
  if (error.name === 'JsonWebTokenError') {
    return new AuthenticationError('Token inválido');
  }
  if (error.name === 'TokenExpiredError') {
    return new AuthenticationError('Token expirado');
  }
  return new AuthenticationError('Error de autenticación');
};

/**
 * Formatea errores de Multer (uploads)
 */
const handleMulterError = (error) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return new ValidationError('El archivo es demasiado grande');
  }
  if (error.code === 'LIMIT_FILE_COUNT') {
    return new ValidationError('Demasiados archivos');
  }
  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    return new ValidationError('Campo de archivo inesperado');
  }
  return new ValidationError('Error al subir archivo');
};

/**
 * Obtiene el error apropiado según el tipo
 */
const getErrorResponse = (err) => {
  // Errores de nuestra aplicación
  if (err instanceof AppError) {
    return err;
  }
  
  // Errores de Prisma
  if (err.code && err.code.startsWith('P')) {
    return handlePrismaError(err);
  }
  
  // Errores de validación (Joi/Zod)
  if (err.name === 'ValidationError' && err.details) {
    return handleValidationError(err);
  }
  
  // Errores de JWT
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return handleJWTError(err);
  }
  
  // Errores de Multer
  if (err.name === 'MulterError') {
    return handleMulterError(err);
  }
  
  // Error genérico
  return new AppError(
    process.env.NODE_ENV === 'production' 
      ? 'Error interno del servidor' 
      : err.message,
    500,
    false
  );
};

/**
 * Middleware principal de manejo de errores
 */
export const errorHandler = (err, req, res, next) => {
  const error = getErrorResponse(err);
  
  // Información del contexto del error
  const errorContext = {
    timestamp: error.timestamp || new Date().toISOString(),
    path: req.path,
    method: req.method,
    ip: req.ip || req.connection.remoteAddress,
    userId: req.user?.id,
    statusCode: error.statusCode,
    message: error.message
  };
  
  // Logging según la severidad
  if (error.statusCode >= 500) {
    logger.error('Server Error', {
      ...errorContext,
      stack: err.stack,
      originalError: err.message
    });
  } else if (error.statusCode >= 400) {
    logger.warn('Client Error', errorContext);
  }
  
  // Respuesta al cliente
  const errorResponse = {
    error: {
      message: error.message,
      status: error.statusCode,
      timestamp: error.timestamp || new Date().toISOString(),
      path: req.path
    }
  };
  
  // En desarrollo, incluir más detalles
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.stack = err.stack;
    errorResponse.error.details = error.details;
  }
  
  // En producción, solo incluir detalles si es error operacional
  if (process.env.NODE_ENV === 'production' && error.details) {
    errorResponse.error.details = error.details;
  }
  
  // Enviar respuesta
  res.status(error.statusCode).json(errorResponse);
  
  // Si es un error no operacional, podríamos considerar reiniciar el servidor
  if (!isOperationalError(error)) {
    logger.error('💥 Non-operational error detected', {
      error: err.message,
      stack: err.stack
    });
    
    // En producción, podrías querer hacer un graceful shutdown aquí
    // process.exit(1);
  }
};

/**
 * Middleware para rutas no encontradas (404)
 */
export const notFoundHandler = (req, res, next) => {
  const error = new NotFoundError(`Ruta ${req.originalUrl}`);
  next(error);
};

/**
 * Wrapper para funciones async que captura errores automáticamente
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Middleware para validar schemas (Joi/Zod)
 */
export const validateSchema = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/["']/g, '')
      }));
      
      throw new ValidationError('Error de validación', details);
    }
    
    // Reemplazar con valores validados
    req[property] = value;
    next();
  };
};