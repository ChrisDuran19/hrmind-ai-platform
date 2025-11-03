import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import prisma from '../../config/database.js';
import { logger } from '../../utils/logger.js';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'hrmind-secret-key-2025';
const JWT_EXPIRES = '7d';

// ==================== HELPER FUNCTIONS ====================

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      companyId: user.companyId, // ✅ INCLUIDO
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
};

// ==================== ROUTES ====================

// POST /api/auth/login - Iniciar sesión
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar entrada
    if (!email || !password) {
      logger.warn('Login attempt without email or password');
      return res.status(400).json({
        success: false,
        error: 'Email y contraseña son requeridos'
      });
    }

    logger.info('🔐 Login attempt', { email });

    // Buscar usuario en la base de datos
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        employee: true // Incluir datos del empleado si existen
      }
    });

    if (!user) {
      logger.warn('❌ Login failed: user not found', { email });
      return res.status(401).json({
        success: false,
        error: 'Email o contraseña incorrectos'
      });
    }

    // Verificar si el usuario tiene companyId
    if (!user.companyId) {
      logger.warn('❌ User without companyId', { userId: user.id, email });
      return res.status(400).json({
        success: false,
        error: 'Usuario no tiene empresa asociada. Contacta al administrador.'
      });
    }

    // Verificar contraseña
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      logger.warn('❌ Login failed: invalid password', { email });
      return res.status(401).json({
        success: false,
        error: 'Email o contraseña incorrectos'
      });
    }

    // Generar token
    const token = generateToken(user);

    logger.info('✅ Login successful', {
      userId: user.id,
      email,
      companyId: user.companyId
    });

    // Respuesta exitosa
    res.json({
      success: true,
      message: 'Autenticación exitosa',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          companyId: user.companyId
        }
      }
    });

  } catch (error) {
    logger.error('❌ Login Error', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'Error en el servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/auth/register - Registrar nuevo usuario
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, companyId, role } = req.body;

    // Validar entrada
    if (!email || !password || !firstName || !lastName || !companyId) {
      logger.warn('Register attempt with missing fields');
      return res.status(400).json({
        success: false,
        error: 'Email, contraseña, nombre, apellido y companyId son requeridos'
      });
    }

    logger.info('📝 Register attempt', { email, companyId });

    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      logger.warn('❌ User already exists', { email });
      return res.status(409).json({
        success: false,
        error: 'El email ya está registrado'
      });
    }

    // Verificar que la companyId existe
    const company = await prisma.company.findUnique({
      where: { id: companyId }
    });

    if (!company) {
      logger.warn('❌ Company not found', { companyId });
      return res.status(400).json({
        success: false,
        error: 'Empresa no encontrada'
      });
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        companyId, // ✅ INCLUIDO
        role: role || 'EMPLOYEE'
      }
    });

    // Crear empleado asociado (opcional)
    try {
      await prisma.employee.create({
        data: {
          employeeCode: `EMP-${Date.now()}`,
          firstName,
          lastName,
          email,
          companyId,
          role: 'Empleado',
          department: 'General',
          location: 'Por definir',
          status: 'ACTIVE',
          joinDate: new Date(),
          performance: 0,
          projects: 0,
          tasksCompleted: 0,
          userId: newUser.id
        }
      });
    } catch (employeeError) {
      logger.warn('⚠️ Could not create employee', { error: employeeError.message });
      // No fallar el registro si no se crea el empleado
    }

    // Generar token
    const token = generateToken(newUser);

    logger.info('✅ User registered successfully', {
      userId: newUser.id,
      email,
      companyId
    });

    // Respuesta exitosa
    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          role: newUser.role,
          companyId: newUser.companyId
        }
      }
    });

  } catch (error) {
    logger.error('❌ Register Error', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'Error en el servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/auth/me - Obtener datos del usuario autenticado
router.get('/me', (req, res) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: 'Token no proporcionado'
      });
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.substring(7)
      : authHeader;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Token no válido'
      });
    }

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || JWT_SECRET);

    logger.info('✅ User verified', { userId: decoded.id });

    res.json({
      success: true,
      data: {
        user: {
          id: decoded.id,
          email: decoded.email,
          firstName: decoded.firstName,
          lastName: decoded.lastName,
          role: decoded.role,
          companyId: decoded.companyId
        }
      }
    });

  } catch (error) {
    logger.error('❌ Auth Error', { error: error.message });
    res.status(401).json({
      success: false,
      error: 'Token inválido o expirado'
    });
  }
});

// POST /api/auth/logout - Cerrar sesión (opcional - client side)
router.post('/logout', (req, res) => {
  logger.info('👋 User logged out');
  res.json({
    success: true,
    message: 'Sesión cerrada exitosamente'
  });
});

// POST /api/auth/refresh - Refrescar token
router.post('/refresh', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: 'Token no proporcionado'
      });
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.substring(7)
      : authHeader;

    const decoded = jwt.verify(token, process.env.JWT_SECRET || JWT_SECRET);
    const newToken = generateToken(decoded);

    logger.info('🔄 Token refreshed', { userId: decoded.id });

    res.json({
      success: true,
      data: {
        token: newToken
      }
    });

  } catch (error) {
    logger.error('❌ Refresh Error', { error: error.message });
    res.status(401).json({
      success: false,
      error: 'No se pudo refrescar el token'
    });
  }
});

export default router;