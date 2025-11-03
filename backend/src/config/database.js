import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

/**
 * Configuración de logging según ambiente
 */
const logConfig = process.env.NODE_ENV === 'development'
  ? [
      {
        emit: 'event',
        level: 'query',
      },
      {
        emit: 'event',
        level: 'error',
      },
      {
        emit: 'event',
        level: 'info',
      },
      {
        emit: 'event',
        level: 'warn',
      },
    ]
  : [
      {
        emit: 'event',
        level: 'error',
      },
      {
        emit: 'event',
        level: 'warn',
      },
    ];

/**
 * Crear instancia de Prisma Client
 */
const prisma = new PrismaClient({
  log: logConfig,
  errorFormat: process.env.NODE_ENV === 'development' ? 'pretty' : 'minimal',
});

// ============================================
// Event Handlers
// ============================================

/**
 * Log de queries en desarrollo
 */
if (process.env.NODE_ENV === 'development') {
  prisma.$on('query', (e) => {
    // Solo loguear queries lentas (>100ms)
    if (e.duration > 100) {
      logger.warn('Slow Query Detected', {
        query: e.query,
        duration: `${e.duration}ms`,
        params: e.params,
        target: e.target
      });
    } else {
      logger.debug('Prisma Query', {
        query: e.query.substring(0, 100) + '...',
        duration: `${e.duration}ms`
      });
    }
  });
}

/**
 * Log de errores
 */
prisma.$on('error', (e) => {
  logger.error('Prisma Error', {
    message: e.message,
    target: e.target,
    timestamp: e.timestamp
  });
});

/**
 * Log de warnings
 */
prisma.$on('warn', (e) => {
  logger.warn('Prisma Warning', {
    message: e.message,
    target: e.target,
    timestamp: e.timestamp
  });
});

/**
 * Log de info
 */
prisma.$on('info', (e) => {
  logger.info('Prisma Info', {
    message: e.message,
    target: e.target,
    timestamp: e.timestamp
  });
});

// ============================================
// Middlewares
// ============================================

/**
 * Middleware para logging y performance monitoring
 */
prisma.$use(async (params, next) => {
  const before = Date.now();
  
  try {
    const result = await next(params);
    const after = Date.now();
    const duration = after - before;
    
    // Log solo en desarrollo o para queries lentas
    if (process.env.NODE_ENV === 'development' || duration > 1000) {
      const logLevel = duration > 1000 ? 'warn' : 'debug';
      logger[logLevel]('Prisma Operation', {
        model: params.model,
        action: params.action,
        duration: `${duration}ms`
      });
    }
    
    return result;
  } catch (error) {
    const after = Date.now();
    const duration = after - before;
    
    logger.error('Prisma Operation Failed', {
      model: params.model,
      action: params.action,
      duration: `${duration}ms`,
      error: error.message
    });
    
    throw error;
  }
});

/**
 * Middleware para soft deletes (DESHABILITADO)
 * El modelo Employee no tiene campo deletedAt
 * Si necesitas soft deletes en el futuro:
 * 1. Agrega 'deletedAt DateTime?' al schema.prisma
 * 2. Ejecuta 'npx prisma migrate dev'
 * 3. Descomenta este middleware
 */
/*
// Modelos que soportan soft deletes
const SOFT_DELETE_MODELS = ['User']; // Agrega aquí los modelos con deletedAt

prisma.$use(async (params, next) => {
  // Solo aplicar soft deletes a modelos específicos
  if (!SOFT_DELETE_MODELS.includes(params.model)) {
    return next(params);
  }

  if (params.action === 'delete') {
    params.action = 'update';
    params.args['data'] = { deletedAt: new Date() };
  }
  
  if (params.action === 'deleteMany') {
    params.action = 'updateMany';
    if (params.args.data !== undefined) {
      params.args.data['deletedAt'] = new Date();
    } else {
      params.args['data'] = { deletedAt: new Date() };
    }
  }
  
  if (params.action === 'findUnique' || params.action === 'findFirst') {
    params.action = 'findFirst';
    params.args.where['deletedAt'] = null;
  }
  
  if (params.action === 'findMany') {
    if (params.args.where) {
      if (params.args.where.deletedAt === undefined) {
        params.args.where['deletedAt'] = null;
      }
    } else {
      params.args['where'] = { deletedAt: null };
    }
  }
  
  return next(params);
});
*/

// ============================================
// Helper Functions
// ============================================

/**
 * Verificar conexión a la base de datos
 */
export async function checkDatabaseConnection() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error('Database connection check failed', { error: error.message });
    return false;
  }
}

/**
 * Ejecutar migraciones programáticamente (usar con cuidado)
 */
export async function runMigrations() {
  try {
    // Esto requiere tener prisma-cli instalado
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execPromise = promisify(exec);
    
    logger.info('Running database migrations...');
    const { stdout, stderr } = await execPromise('npx prisma migrate deploy');
    
    if (stderr) {
      logger.error('Migration stderr', { stderr });
    }
    
    logger.info('Migrations completed', { stdout });
    return true;
  } catch (error) {
    logger.error('Migration failed', { error: error.message });
    return false;
  }
}

/**
 * Obtener estadísticas de la base de datos
 */
export async function getDatabaseStats() {
  try {
    const tables = await prisma.$queryRaw`
      SELECT 
        table_name,
        table_rows
      FROM information_schema.tables
      WHERE table_schema = DATABASE()
    `;
    
    return tables;
  } catch (error) {
    logger.error('Failed to get database stats', { error: error.message });
    return [];
  }
}

/**
 * Transacción con retry automático
 */
export async function transactionWithRetry(callback, maxRetries = 3) {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await prisma.$transaction(callback);
    } catch (error) {
      lastError = error;
      
      if (attempt < maxRetries) {
        logger.warn(`Transaction attempt ${attempt} failed, retrying...`, {
          error: error.message
        });
        
        // Esperar antes de reintentar (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 100));
      }
    }
  }
  
  logger.error('Transaction failed after max retries', {
    error: lastError.message,
    maxRetries
  });
  
  throw lastError;
}

export default prisma;
export { prisma };