// backend/src/api/controllers/authController.js
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { logger } from '../../utils/logger.js';
import prisma from '../../config/database.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email y contraseña son requeridos'
      });
    }

    // Buscar usuario por email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        employee: {
          include: {
            company: true
          }
        }
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    // Obtener companyId del empleado asociado
    let companyId = null;
    if (user.employee && user.employee.companyId) {
      companyId = user.employee.companyId;
    }

    if (!companyId) {
      logger.warn('Usuario sin companyId asociado', { userId: user.id, email });
      return res.status(400).json({
        success: false,
        error: 'Usuario no tiene empresa asociada. Contacta al administrador.'
      });
    }

    // Crear token JWT con todos los datos necesarios
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role || 'USER',
        companyId: companyId, // IMPORTANTE: incluir companyId
        employeeId: user.employee?.id,
        firstName: user.employee?.firstName || user.firstName,
        lastName: user.employee?.lastName || user.lastName
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    logger.info('Usuario autenticado exitosamente', {
      userId: user.id,
      email: user.email,
      companyId
    });

    res.json({
      success: true,
      message: 'Autenticación exitosa',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.employee?.firstName,
          lastName: user.employee?.lastName,
          companyId
        }
      }
    });
  } catch (error) {
    logger.error('Error en login', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'Error en autenticación'
    });
  }
};

export const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, companyId } = req.body;

    if (!email || !password || !firstName || !lastName || !companyId) {
      return res.status(400).json({
        success: false,
        error: 'Todos los campos son requeridos'
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'El email ya está registrado'
      });
    }

    // Verificar que la companyId existe
    const company = await prisma.company.findUnique({
      where: { id: companyId }
    });

    if (!company) {
      return res.status(400).json({
        success: false,
        error: 'Empresa no encontrada'
      });
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: 'USER'
      }
    });

    // Crear empleado asociado
    const employee = await prisma.employee.create({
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
        userId: user.id
      }
    });

    // Crear token JWT
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        companyId: companyId,
        employeeId: employee.id,
        firstName,
        lastName
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    logger.info('Usuario registrado exitosamente', {
      userId: user.id,
      email,
      companyId
    });

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        token,
        user: {
          id: user.id,
          email,
          firstName,
          lastName,
          companyId
        }
      }
    });
  } catch (error) {
    logger.error('Error en registro', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'Error en registro'
    });
  }
};