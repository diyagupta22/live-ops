const { Server } = require('socket.io');
const { socketCorsOptions } = require('../config/cors');
const { releaseLocksBySocketId } = require('../services/ticketLocks');
const log = require('../services/logger');
const { registerDashboardHandlers } = require('./handlers/dashboard.handler');
const { registerLockHandlers } = require('./handlers/lock.handler');

let io = null;

/**
 * Attaches a single Socket.io server to the shared HTTP server.
 * Singleton guard prevents duplicate initialisation on hot-reload.
 */
const initSocket = (httpServer) => {
  if (io) {
    return io;
  }

  io = new Server(httpServer, {
    cors: socketCorsOptions,
  });

  io.on('connection', (socket) => {
    log.connect(socket.id);

    registerDashboardHandlers(socket);
    registerLockHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      log.disconnect(socket.id, reason);

      // Ghost disconnect: auto-release all locks owned by this socket
      const releasedTicketIds = releaseLocksBySocketId(socket.id);
      log.ghostUnlock(socket.id, releasedTicketIds);

      for (const ticketId of releasedTicketIds) {
        io.emit('ticket_unlocked', { ticketId });
      }
    });
  });

  return io;
};

module.exports = { initSocket };
