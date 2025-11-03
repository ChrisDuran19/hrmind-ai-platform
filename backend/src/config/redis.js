import Redis from 'ioredis';
import { logger } from '../utils/logger.js';

let redis = null;
let isConnected = false;

const REDIS_CONFIG = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB, 10) || 0,
  retryStrategy: (times) => {
    const delay = Math.min(times * 100, 3000);
    logger.warn(`Redis retry attempt ${times}, waiting ${delay}ms`);
    return delay;
  },
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  enableOfflineQueue: true,
  lazyConnect: true,
  connectTimeout: 10000,
  commandTimeout: 5000
};

/**
 * Inicializar conexión a Redis
 */
export async function initializeRedis() {
  try {
    redis = new Redis(REDIS_CONFIG);
    
    // Event handlers
    redis.on('connect', () => {
      logger.info('📦 Redis: Connecting...');
    });
    
    redis.on('ready', () => {
      isConnected = true;
      logger.info('✅ Redis: Connected and ready');
    });
    
    redis.on('error', (err) => {
      isConnected = false;
      logger.error('❌ Redis Error', { 
        error: err.message,
        code: err.code 
      });
    });
    
    redis.on('close', () => {
      isConnected = false;
      logger.warn('⚠️ Redis: Connection closed');
    });
    
    redis.on('reconnecting', (delay) => {
      logger.info(`🔄 Redis: Reconnecting in ${delay}ms...`);
    });
    
    redis.on('end', () => {
      isConnected = false;
      logger.info('🔚 Redis: Connection ended');
    });
    
    // Intentar conectar
    await redis.connect();
    
    // Verificar conexión con ping
    await redis.ping();
    
    logger.info('✅ Redis initialized successfully');
    
    return redis;
  } catch (error) {
    logger.warn('⚠️ Redis initialization failed (running in degraded mode)', {
      error: error.message
    });
    
    // No lanzar error, permitir que la app funcione sin Redis
    return null;
  }
}

/**
 * Cerrar conexión a Redis
 */
export async function closeRedis() {
  if (redis) {
    try {
      await redis.quit();
      logger.info('✅ Redis connection closed gracefully');
    } catch (error) {
      logger.error('Error closing Redis connection', { error: error.message });
      redis.disconnect();
    } finally {
      redis = null;
      isConnected = false;
    }
  }
}

/**
 * Obtener cliente Redis
 */
export function getRedisClient() {
  if (!redis || !isConnected) {
    logger.warn('Redis client not available');
    return null;
  }
  return redis;
}

/**
 * Verificar si Redis está conectado
 */
export function isRedisConnected() {
  return isConnected && redis !== null;
}

/**
 * Wrapper para operaciones Redis con fallback
 */
export async function redisOperation(operation, fallback = null) {
  if (!isRedisConnected()) {
    logger.warn('Redis not available, using fallback');
    return fallback;
  }
  
  try {
    return await operation(redis);
  } catch (error) {
    logger.error('Redis operation failed', { error: error.message });
    return fallback;
  }
}

// ============================================
// Helper Functions
// ============================================

/**
 * Set con expiración
 */
export async function setWithExpiry(key, value, expirySeconds = 3600) {
  return redisOperation(
    async (client) => {
      const serialized = typeof value === 'object' ? JSON.stringify(value) : value;
      return await client.setex(key, expirySeconds, serialized);
    },
    null
  );
}

/**
 * Get y parsear JSON automáticamente
 */
export async function get(key) {
  return redisOperation(
    async (client) => {
      const value = await client.get(key);
      if (!value) return null;
      
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    },
    null
  );
}

/**
 * Delete múltiples keys
 */
export async function deleteKeys(pattern) {
  return redisOperation(
    async (client) => {
      const keys = await client.keys(pattern);
      if (keys.length === 0) return 0;
      return await client.del(...keys);
    },
    0
  );
}

/**
 * Incrementar contador con expiración
 */
export async function incrementWithExpiry(key, expirySeconds = 3600) {
  return redisOperation(
    async (client) => {
      const pipeline = client.pipeline();
      pipeline.incr(key);
      pipeline.expire(key, expirySeconds);
      const results = await pipeline.exec();
      return results[0][1]; // Retornar el valor incrementado
    },
    null
  );
}

/**
 * Cache wrapper para funciones
 */
export async function cacheWrapper(key, fetchFunction, expirySeconds = 3600) {
  // Intentar obtener del cache
  const cached = await get(key);
  if (cached !== null) {
    logger.debug(`Cache hit: ${key}`);
    return cached;
  }
  
  // Si no está en cache, ejecutar función y guardar
  logger.debug(`Cache miss: ${key}`);
  const result = await fetchFunction();
  await setWithExpiry(key, result, expirySeconds);
  
  return result;
}

/**
 * Rate limiting helper
 */
export async function checkRateLimit(identifier, maxRequests, windowSeconds) {
  return redisOperation(
    async (client) => {
      const key = `ratelimit:${identifier}`;
      const current = await incrementWithExpiry(key, windowSeconds);
      
      return {
        allowed: current <= maxRequests,
        current,
        limit: maxRequests,
        resetIn: windowSeconds
      };
    },
    { allowed: true, current: 0, limit: maxRequests, resetIn: windowSeconds }
  );
}

export { redis };