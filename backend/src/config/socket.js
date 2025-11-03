import { logger } from '../utils/logger.js';
import jwt from 'jsonwebtoken';

// Map para rastrear usuarios conectados
const connectedUsers = new Map();
const roomMembers = new Map();

/**
 * Middleware de autenticación para Socket.IO
 */
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    socket.user = decoded;
    
    next();
  } catch (error) {
    logger.error('Socket authentication failed', { error: error.message });
    next(new Error('Authentication error: Invalid token'));
  }
};

/**
 * Inicializar Socket.IO con todos los manejadores de eventos
 */
export function initializeSocketIO(io) {
  // Aplicar middleware de autenticación (opcional, descomenta si necesitas auth)
  // io.use(authenticateSocket);
  
  io.on('connection', (socket) => {
    const userId = socket.userId || socket.id;
    const clientInfo = {
      socketId: socket.id,
      userId,
      ip: socket.handshake.address,
      userAgent: socket.handshake.headers['user-agent'],
      connectedAt: new Date().toISOString()
    };
    
    connectedUsers.set(socket.id, clientInfo);
    
    logger.info('🔌 Client connected', {
      socketId: socket.id,
      userId,
      totalConnections: connectedUsers.size
    });
    
    // Emitir al cliente que está conectado
    socket.emit('connected', {
      socketId: socket.id,
      message: 'Successfully connected to server'
    });
    
    // ============================================
    // Room Management
    // ============================================
    
    socket.on('join-room', (room, callback) => {
      try {
        if (!room || typeof room !== 'string') {
          throw new Error('Invalid room name');
        }
        
        socket.join(room);
        
        // Rastrear miembros de la sala
        if (!roomMembers.has(room)) {
          roomMembers.set(room, new Set());
        }
        roomMembers.get(room).add(socket.id);
        
        const roomSize = roomMembers.get(room).size;
        
        logger.info('User joined room', {
          socketId: socket.id,
          userId,
          room,
          roomSize
        });
        
        // Notificar a otros en la sala
        socket.to(room).emit('user-joined', {
          socketId: socket.id,
          userId,
          room,
          timestamp: new Date().toISOString()
        });
        
        // Confirmar al cliente
        if (typeof callback === 'function') {
          callback({ success: true, room, members: roomSize });
        }
      } catch (error) {
        logger.error('Error joining room', { 
          error: error.message,
          socketId: socket.id,
          room 
        });
        
        if (typeof callback === 'function') {
          callback({ success: false, error: error.message });
        }
      }
    });
    
    socket.on('leave-room', (room, callback) => {
      try {
        socket.leave(room);
        
        // Actualizar miembros de la sala
        if (roomMembers.has(room)) {
          roomMembers.get(room).delete(socket.id);
          if (roomMembers.get(room).size === 0) {
            roomMembers.delete(room);
          }
        }
        
        logger.info('User left room', {
          socketId: socket.id,
          userId,
          room
        });
        
        // Notificar a otros en la sala
        socket.to(room).emit('user-left', {
          socketId: socket.id,
          userId,
          room,
          timestamp: new Date().toISOString()
        });
        
        if (typeof callback === 'function') {
          callback({ success: true });
        }
      } catch (error) {
        logger.error('Error leaving room', { 
          error: error.message,
          socketId: socket.id,
          room 
        });
        
        if (typeof callback === 'function') {
          callback({ success: false, error: error.message });
        }
      }
    });
    
    // ============================================
    // Messaging
    // ============================================
    
    socket.on('send-message', (data, callback) => {
      try {
        const { room, message, type = 'text' } = data;
        
        if (!room || !message) {
          throw new Error('Room and message are required');
        }
        
        const messageData = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          socketId: socket.id,
          userId,
          message,
          type,
          room,
          timestamp: new Date().toISOString()
        };
        
        // Enviar a todos en la sala excepto al remitente
        socket.to(room).emit('new-message', messageData);
        
        logger.info('Message sent', {
          socketId: socket.id,
          room,
          messageId: messageData.id
        });
        
        if (typeof callback === 'function') {
          callback({ success: true, messageId: messageData.id });
        }
      } catch (error) {
        logger.error('Error sending message', { 
          error: error.message,
          socketId: socket.id 
        });
        
        if (typeof callback === 'function') {
          callback({ success: false, error: error.message });
        }
      }
    });
    
    // ============================================
    // Typing Indicators
    // ============================================
    
    socket.on('typing-start', (room) => {
      socket.to(room).emit('user-typing', {
        socketId: socket.id,
        userId,
        room
      });
    });
    
    socket.on('typing-stop', (room) => {
      socket.to(room).emit('user-stopped-typing', {
        socketId: socket.id,
        userId,
        room
      });
    });
    
    // ============================================
    // Presence
    // ============================================
    
    socket.on('update-presence', (status) => {
      const validStatuses = ['online', 'away', 'busy', 'offline'];
      if (!validStatuses.includes(status)) {
        logger.warn('Invalid presence status', { status, socketId: socket.id });
        return;
      }
      
      socket.broadcast.emit('presence-updated', {
        userId,
        status,
        timestamp: new Date().toISOString()
      });
      
      logger.info('Presence updated', { userId, status });
    });
    
    // ============================================
    // Notifications
    // ============================================
    
    socket.on('send-notification', (data) => {
      const { targetUserId, notification } = data;
      
      // Buscar socket del usuario objetivo
      const targetSocket = Array.from(connectedUsers.values())
        .find(user => user.userId === targetUserId);
      
      if (targetSocket) {
        io.to(targetSocket.socketId).emit('notification', {
          ...notification,
          timestamp: new Date().toISOString()
        });
        
        logger.info('Notification sent', {
          from: userId,
          to: targetUserId
        });
      }
    });
    
    // ============================================
    // Error Handling
    // ============================================
    
    socket.on('error', (error) => {
      logger.error('Socket error', {
        socketId: socket.id,
        error: error.message
      });
    });
    
    // ============================================
    // Disconnect
    // ============================================
    
    socket.on('disconnect', (reason) => {
      // Limpiar de todas las salas
      roomMembers.forEach((members, room) => {
        if (members.has(socket.id)) {
          members.delete(socket.id);
          socket.to(room).emit('user-left', {
            socketId: socket.id,
            userId,
            room,
            timestamp: new Date().toISOString()
          });
          
          if (members.size === 0) {
            roomMembers.delete(room);
          }
        }
      });
      
      connectedUsers.delete(socket.id);
      
      logger.info('🔌 Client disconnected', {
        socketId: socket.id,
        userId,
        reason,
        totalConnections: connectedUsers.size
      });
    });
    
    socket.on('disconnecting', () => {
      logger.info('Client disconnecting', {
        socketId: socket.id,
        rooms: Array.from(socket.rooms)
      });
    });
  });
  
  // ============================================
  // Server Stats (Opcional)
  // ============================================
  
  // Emitir estadísticas cada 30 segundos
  if (process.env.NODE_ENV === 'development') {
    setInterval(() => {
      const stats = {
        connectedUsers: connectedUsers.size,
        activeRooms: roomMembers.size,
        timestamp: new Date().toISOString()
      };
      
      logger.debug('Socket.IO Stats', stats);
    }, 30000);
  }
  
  logger.info('✅ Socket.IO initialized successfully');
}

/**
 * Obtener estadísticas de conexiones
 */
export function getSocketStats() {
  return {
    connectedUsers: connectedUsers.size,
    activeRooms: roomMembers.size,
    users: Array.from(connectedUsers.values()),
    rooms: Array.from(roomMembers.entries()).map(([room, members]) => ({
      room,
      memberCount: members.size,
      members: Array.from(members)
    }))
  };
}

/**
 * Enviar notificación a un usuario específico
 */
export function sendToUser(io, userId, event, data) {
  const userSocket = Array.from(connectedUsers.values())
    .find(user => user.userId === userId);
  
  if (userSocket) {
    io.to(userSocket.socketId).emit(event, data);
    return true;
  }
  
  return false;
}

/**
 * Enviar a todos los usuarios en una sala
 */
export function sendToRoom(io, room, event, data) {
  io.to(room).emit(event, data);
}

/**
 * Broadcast a todos los usuarios conectados
 */
export function broadcastToAll(io, event, data) {
  io.emit(event, data);
}