import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import predictionRoutes from './predictionRoutes.js';
import authRoutes from './auth.routes.js';
import evaluationRoutes from './evaluation.routes.js';
import climateRoutes from './climate.routes.js';
import burnoutRoutes from './burnout.routes.js';
import aiRoutes from './ai.routes.js';
import employeeRoutes from './employeeRoutes.js';
import analyticsRoutes from './analytics.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import professionalRoutes from './professionals.routes.js';
// import consultationRoutes from './consultations.routes.js'; // Deshabilitado temporalmente

const router = Router();

console.log('========================================');
console.log('📌 Inicializando rutas de la API...');
console.log('========================================');

// ==================== HEALTH CHECK ====================
router.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    message: 'API funcionando correctamente',
    version: '1.0.0'
  });
});

// ==================== ROOT API ====================
router.get('/', (req, res) => {
  res.json({ 
    message: 'HRMind AI Platform API',
    version: '1.0.0',
    documentation: '/api/docs',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      evaluations: '/api/evaluations',
      climate: '/api/climate',
      burnout: '/api/burnout',
      ai: '/api/ai',
      predictions: '/api/predictions',
      employees: '/api/employees',
      analytics: '/api/analytics',
      dashboard: '/api/dashboard',
      professionals: '/api/professionals'
      // consultations: '/api/consultations' // Deshabilitado temporalmente
    }
  });
});

// ==================== MOUNT ROUTES ====================
console.log('🔄 Montando rutas...');

router.use('/auth', authRoutes);
console.log('  ✅ /api/auth');

router.use('/evaluations', evaluationRoutes);
console.log('  ✅ /api/evaluations');

router.use('/climate', climateRoutes);
console.log('  ✅ /api/climate');

router.use('/burnout', burnoutRoutes);
console.log('  ✅ /api/burnout');

router.use('/ai', aiRoutes);
console.log('  ✅ /api/ai');

router.use('/predictions', predictionRoutes);
console.log('  ✅ /api/predictions');

router.use('/employees', employeeRoutes);
console.log('  ✅ /api/employees');

router.use('/analytics', authenticate, analyticsRoutes);
console.log('  ✅ /api/analytics');

router.use('/dashboard', dashboardRoutes);
console.log('  ✅ /api/dashboard');

router.use('/professionals', professionalRoutes);
console.log('  ✅ /api/professionals');

// router.use('/consultations', consultationRoutes); // Deshabilitado temporalmente
// console.log('  ✅ /api/consultations');

console.log('========================================');
console.log('✅ Todas las rutas montadas correctamente');
console.log('========================================');

// ==================== 404 HANDLER ====================
router.use('*', (req, res) => {
  console.log(`❌ 404 - Ruta no encontrada: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
    message: `La ruta ${req.method} ${req.originalUrl} no existe`,
    availableEndpoints: {
      health: 'GET /api/health',
      auth: 'POST /api/auth/login, POST /api/auth/register',
      evaluations: 'GET/POST /api/evaluations, GET /api/evaluations/stats',
      climate: 'GET/POST /api/climate',
      burnout: 'GET/POST /api/burnout',
      ai: 'POST /api/ai/analyze',
      predictions: 'POST /api/predictions',
      employees: 'GET/POST /api/employees',
      analytics: 'GET /api/analytics',
      dashboard: 'GET /api/dashboard',
      professionals: 'GET/POST /api/professionals, GET /api/professionals/:id, PUT/DELETE /api/professionals/:id, PATCH /api/professionals/:id/approve, PATCH /api/professionals/:id/reject'
    }
  });
});

// ==================== EXPORT ====================
export default router;