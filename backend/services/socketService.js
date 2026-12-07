const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { corsOptions } = require('../config/cors');

let ioInstance = null;
const connectedUsers = new Map(); // userId -> Set<socketId>

function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: corsOptions,
    allowEIO3: true,
    perMessageDeflate: false,
    httpCompression: false,
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  ioInstance.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required for real-time stream'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = String(decoded.id);
      return next();
    } catch (error) {
      return next(new Error('Invalid or expired authentication token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const userId = socket.userId;
    const userRoom = `user:${userId}`;
    socket.join(userRoom);

    if (!connectedUsers.has(userId)) {
      connectedUsers.set(userId, new Set());
    }
    connectedUsers.get(userId).add(socket.id);

    socket.emit('spirometer:connected', {
      status: 'connected',
      timestamp: new Date().toISOString(),
    });

    socket.on('disconnect', () => {
      const sockets = connectedUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          connectedUsers.delete(userId);
        }
      }
    });
  });

  return ioInstance;
}

function getConnectedUserIds() {
  return Array.from(connectedUsers.keys());
}

function emitToUser(userId, eventName, payload) {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(eventName, payload);
}

function emitReadingToUser(userId, payload) {
  emitToUser(userId, 'spirometer:newReading', payload);
}

function broadcastEvent(eventName, payload) {
  if (!ioInstance) return;
  ioInstance.emit(eventName, payload);
}

function broadcastReading(payload) {
  broadcastEvent('spirometer:newReading', payload);
}

module.exports = {
  initSocket,
  getConnectedUserIds,
  emitToUser,
  emitReadingToUser,
  broadcastEvent,
  broadcastReading,
};
