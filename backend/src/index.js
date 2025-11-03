import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';

// Cargar variables de entorno primero
dotenv.config();

console.log('✅ Environment loaded');

// Middlewares y utilidades - con manejo de errores
let errorHandler, notFoundHandler, requestLogger, logger;
let prisma, getRedisClient, initializeRedis, closeRedis, initializeSocketIO;
let getBurnoutPredictionService, routes;

try {
  console.log('📦 Loading errorHandler...');
  const errorHandlerModule = await import('./api/middlewares/errorHandler.js');
  errorHandler = errorHandlerModule.errorHandler;
  notFoundHandler = errorHandlerModule.notFoundHandler;
  console.log('✅ errorHandler loaded');
} catch (error) {
  console.error('❌ Failed to load errorHandler:', error.message);
  process.exit(1);
}

try {
  console.log('📦 Loading requestLogger...');
  const requestLoggerModule = await import('./api/middlewares/requestLogger.js');
  requestLogger = requestLoggerModule.requestLogger;
  console.log('✅ requestLogger loaded');
} catch (error) {
  console.error('❌ Failed to load requestLogger:', error.message);
  process.exit(1);
}

try {
  console.log('📦 Loading logger...');
  const loggerModule = await import('./utils/logger.js');
  logger = loggerModule.logger;
  console.log('✅ logger loaded');
} catch (error) {
  console.error('❌ Failed to load logger:', error.message);
  process.exit(1);
}

try {
  console.log('📦 Loading database...');
  const databaseModule = await import('./config/database.js');
  prisma = databaseModule.default;
  console.log('✅ database loaded');
} catch (error) {
  console.error('❌ Failed to load database:', error.message);
  process.exit(1);
}

try {
  console.log('📦 Loading redis...');
  const redisModule = await import('./config/redis.js');
  getRedisClient = redisModule.getRedisClient;
  initializeRedis = redisModule.initializeRedis;
  closeRedis = redisModule.closeRedis;
  console.log('✅ redis loaded');
} catch (error) {
  console.error('❌ Failed to load redis:', error.message);
  process.exit(1);
}

try {
  console.log('📦 Loading socket...');
  const socketModule = await import('./config/socket.js');
  initializeSocketIO = socketModule.initializeSocketIO;
  console.log('✅ socket loaded');
} catch (error) {
  console.error('❌ Failed to load socket:', error.message);
  process.exit(1);
}

try {
  console.log('📦 Loading burnoutPredictionService...');
  const aiModule = await import('./services/ai/burnoutPredictionService.js');
  getBurnoutPredictionService = aiModule.getBurnoutPredictionService;
  console.log('✅ burnoutPredictionService loaded');
} catch (error) {
  console.error('❌ Failed to load burnoutPredictionService:', error.message);
  process.exit(1);
}

try {
  console.log('📦 Loading routes...');
  const routesModule = await import('./api/routes/index.js');
  routes = routesModule.default;
  console.log('✅ routes loaded');
} catch (error) {
  console.error('❌ Failed to load routes:', error.message);
  process.exit(1);
}

// ============================================
// Environment Configuration
// ============================================

const requiredEnvVars = ['PORT', 'DATABASE_URL', 'JWT_SECRET'];
const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0) {
  logger.error(`❌ Missing required environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}

// ============================================
// Express App & HTTP Server Setup
// ============================================

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.VITE_API_URL || '*',
    methods: ['GET', 'POST'],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000,
  maxHttpBufferSize: 1e6,
  transports: ['websocket', 'polling']
});

app.set('trust proxy', 1);

// ============================================
// Security Middlewares
// ============================================

app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  } : false,
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = process.env.NODE_ENV === 'production'
      ? [process.env.VITE_API_URL]
      : ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174'];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count']
};
app.use(cors(corsOptions));

const createRateLimiter = (windowMinutes, maxRequests, message) => {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    message: { error: 'Too many requests', message },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        path: req.path,
        method: req.method
      });
      res.status(429).json({
        error: 'Too many requests',
        message,
        retryAfter: Math.ceil(windowMinutes * 60)
      });
    }
  });
};

const apiLimiter = createRateLimiter(15, 1000, 'Too many requests');
const authLimiter = createRateLimiter(15, 5, 'Too many login attempts');

app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);

app.use(mongoSanitize({
  replaceWith: '_',
  onSanitize: ({ req, key }) => {
    logger.warn('Sanitized input detected', { ip: req.ip, key, path: req.path });
  }
}));

// ============================================
// General Middlewares
// ============================================

app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) return false;
    return compression.filter(req, res);
  },
  level: 6
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(requestLogger);
app.disable('x-powered-by');

// ============================================
// Routes
// ============================================

app.get('/', (req, res) => {
  res.json({
    message: 'HRMind AI Platform API',
    version: '1.0.0',
    status: 'running'
  });
});

app.get('/health', async (req, res) => {
  try {
    const healthChecks = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV,
      version: '1.0.0',
      checks: {}
    };

    try {
      await prisma.$queryRaw`SELECT 1`;
      healthChecks.checks.database = { status: 'up' };
    } catch (error) {
      healthChecks.checks.database = { status: 'down', message: error.message };
      healthChecks.status = 'degraded';
    }

    try {
      const redis = getRedisClient();
      if (redis) {
        await redis.ping();
        healthChecks.checks.redis = { status: 'up' };
      } else {
        healthChecks.checks.redis = { status: 'disabled' };
      }
    } catch (error) {
      healthChecks.checks.redis = { status: 'down' };
    }

    const memoryUsage = process.memoryUsage();
    healthChecks.memory = {
      used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      unit: 'MB'
    };

    res.status(healthChecks.status === 'ok' ? 200 : 503).json(healthChecks);
  } catch (error) {
    logger.error('Health check failed', { error: error.message });
    res.status(503).json({ status: 'error', message: 'Health check failed' });
  }
});

app.get('/ready', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ready' });
  } catch (error) {
    res.status(503).json({ status: 'not ready' });
  }
});

app.get('/live', (req, res) => {
  res.status(200).json({ status: 'alive' });
});

// ============================================
// Mount API Routes (AQUÍ, DESPUÉS DE DECLARAR app)
// ============================================

app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);

// ============================================
// Graceful Shutdown
// ============================================

let isShuttingDown = false;

const gracefulShutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info(`\n⚠️  ${signal} received. Starting graceful shutdown...`);

  try {
    logger.info('🔄 Closing HTTP server...');
    await new Promise(resolve => httpServer.close(resolve));
    logger.info('✅ HTTP server closed');

    logger.info('🔄 Closing Socket.IO...');
    await new Promise(resolve => io.close(resolve));
    logger.info('✅ Socket.IO closed');

    try {
      await closeRedis();
      logger.info('✅ Redis closed');
    } catch (error) {
      logger.warn('⚠️  Redis already closed');
    }

    logger.info('🔄 Disconnecting database...');
    await prisma.$disconnect();
    logger.info('✅ Database disconnected');

    logger.info('👋 Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Error during shutdown', { error: error.message });
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('uncaughtException', (error) => {
  logger.error('💥 Uncaught Exception', { error: error.message, stack: error.stack });
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});
process.on('unhandledRejection', (reason) => {
  logger.error('💥 Unhandled Rejection', { reason });
  gracefulShutdown('UNHANDLED_REJECTION');
});

// ============================================
// Start Server
// ============================================

const PORT = parseInt(process.env.PORT, 10) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

async function startServer() {
  try {
    logger.info('========================================');
    logger.info('🚀 Starting HRMind AI Backend...');
    logger.info('========================================');

    logger.info('🔄 Connecting to database...');
    await prisma.$connect();
    logger.info('✅ Database connected');

    logger.info('🔄 Initializing Redis...');
    try {
      await initializeRedis();
      logger.info('✅ Redis initialized');
    } catch (error) {
      logger.warn('⚠️  Redis initialization failed', { error: error.message });
    }

    logger.info('🔄 Initializing Socket.IO...');
    initializeSocketIO(io);
    logger.info('✅ Socket.IO initialized');

    logger.info('🔄 Initializing AI Service...');
    try {
      await getBurnoutPredictionService();
      logger.info('✅ AI Service initialized');
    } catch (error) {
      logger.warn('⚠️  AI Service initialization failed', { error: error.message });
    }

    await new Promise((resolve, reject) => {
      httpServer.listen(PORT, HOST, (error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    logger.info('========================================');
    logger.info('✅ HRMind AI Backend running');
    logger.info(`📡 Server: http://${HOST}:${PORT}`);
    logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`🕐 Started: ${new Date().toLocaleString()}`);
    logger.info(`💾 PID: ${process.pid}`);
    logger.info('========================================');
  } catch (error) {
    logger.error('❌ Failed to start server', { error: error.message, stack: error.stack });
    await gracefulShutdown('STARTUP_ERROR');
  }
}

startServer();

export { app, io, httpServer };
