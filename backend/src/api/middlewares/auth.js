// backend/src/middlewares/auth.js

import jwt from 'jsonwebtoken';
import { logger } from '../../utils/logger.js';

/**
 * Middleware de autenticación con JWT
 * 
 * - En producción: requiere un token JWT válido en el header `Authorization: Bearer <token>`
 * - En desarrollo: permite acceso anónimo SOLO si no se proporciona token (útil para testing rápido)
 *   ⚠️ Esto se puede desactivar fácilmente si prefieres seguridad estricta desde el inicio.
 */
export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Si no hay header de autorización
  if (!authHeader) {
    if (process.env.NODE_ENV === 'production') {
      return res.status(401).json({
        success: false,
        error: 'Token no proporcionado'
      });
    }

    // Modo desarrollo: usuario anónimo (solo para facilitar pruebas iniciales)
    logger.warn('No token provided – using anonymous user (development only)');
    req.user = { id: 'anonymous', role: 'user', email: 'anonymous@example.com' };
    return next();
  }

  // Extraer token (soporta "Bearer <token>" o solo el token)
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.substring(7)
    : authHeader;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Token no válido'
    });
  }

  try {
    // Verificar el token con el secreto
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      logger.error('JWT_SECRET is not defined in environment variables');
      return res.status(500).json({
        success: false,
        error: 'Error interno: configuración de autenticación incompleta'
      });
    }

    const decoded = jwt.verify(token, secret);
    req.user = decoded; // { id, email, role, companyId, iat, exp, ... }
    next();
  } catch (error) {
    logger.error('JWT verification failed', {
      error: error.message,
      token: token.substring(0, 10) + '...' // solo para logs (no exponer todo el token)
    });

    if (process.env.NODE_ENV === 'production') {
      return res.status(401).json({
        success: false,
        error: 'Token inválido o expirado'
      });
    }

    // En desarrollo: fallback a anónimo (opcional – puedes comentar esta parte si quieres ser estricto)
    logger.warn('JWT invalid – falling back to anonymous user (development only)');
    req.user = { id: 'anonymous', role: 'user', email: 'anonymous@example.com' };
    next();
  }
};

/**
 * Middleware de autorización por roles
 * 
 * Uso:
 *   - authorize() → solo requiere autenticación (cualquier rol)
 *   - authorize('ADMIN') → solo ADMIN
 *   - authorize('ADMIN', 'HR_MANAGER') → cualquiera de los dos
 * 
 * Nota: En producción, el usuario anónimo ('anonymous') siempre será rechazado.
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Caso: no hay usuario en la solicitud (debería ser raro si `authenticate` se usó antes)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'No autenticado'
      });
    }

    // En producción, no se permite usuario anónimo
    if (req.user.id === 'anonymous' && process.env.NODE_ENV === 'production') {
      return res.status(401).json({
        success: false,
        error: 'Autenticación requerida'
      });
    }

    // Si se especificaron roles, verificar que el rol del usuario esté permitido
    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      logger.warn('Unauthorized role access attempt', {
        userId: req.user.id,
        userRole: req.user.role,
        allowedRoles,
        path: req.path,
        method: req.method
      });

      return res.status(403).json({
        success: false,
        error: 'No autorizado para esta acción'
      });
    }

    next();
  };
};