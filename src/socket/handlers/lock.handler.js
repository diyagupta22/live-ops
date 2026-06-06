const {
  isLocked,
  lockTicket,
  unlockTicket,
} = require('../../services/ticketLocks');
const log = require('../../services/logger');

/**
 * Registers lock / unlock socket handlers.
 *
 * lock_ticket   — acquire a lock; broadcast ticket_locked on success
 * unlock_ticket — release a lock; broadcast ticket_unlocked to all clients
 */
const registerLockHandlers = (io, socket) => {
  socket.on('lock_ticket', ({ ticketId, agentName }) => {
    if (!ticketId || !agentName) {
      return;
    }

    if (isLocked(ticketId)) {
      log.lockFailed(ticketId, socket.id);
      socket.emit('lock_failed', { ticketId });
      return;
    }

    lockTicket(ticketId, socket.id, agentName);
    log.lock(ticketId, agentName, socket.id);
    io.emit('ticket_locked', { ticketId, agentName });
  });

  socket.on('unlock_ticket', ({ ticketId }) => {
    if (!ticketId) {
      return;
    }

    if (!isLocked(ticketId)) {
      return;
    }

    unlockTicket(ticketId);
    log.unlock(ticketId, socket.id);
    io.emit('ticket_unlocked', { ticketId });
  });
};

module.exports = { registerLockHandlers };
