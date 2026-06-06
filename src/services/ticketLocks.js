/**
 * In-memory ticket lock store.
 *
 * Map structure:
 *   ticketId => { socketId, agentName }
 */
const ticketLocks = new Map();

/** Returns true if the ticket is currently locked. */
const isLocked = (ticketId) => ticketLocks.has(ticketId);

/**
 * Stores a lock for a ticket.
 * Caller must verify the ticket is not already locked.
 */
const lockTicket = (ticketId, socketId, agentName) => {
  ticketLocks.set(ticketId, { socketId, agentName });
};

/** Removes a lock. Returns true if a lock existed. */
const unlockTicket = (ticketId) => ticketLocks.delete(ticketId);

/** Returns all active locks as an array for API / socket responses. */
const getLockStatus = () =>
  Array.from(ticketLocks.entries()).map(([ticketId, lock]) => ({
    ticketId,
    agentName: lock.agentName,
  }));

/**
 * Releases every lock held by a disconnected socket.
 * Single-pass Map iteration for efficiency.
 */
const releaseLocksBySocketId = (socketId) => {
  const released = [];

  for (const [ticketId, lock] of ticketLocks) {
    if (lock.socketId === socketId) {
      ticketLocks.delete(ticketId);
      released.push(ticketId);
    }
  }

  return released;
};

module.exports = {
  isLocked,
  lockTicket,
  unlockTicket,
  getLockStatus,
  releaseLocksBySocketId,
};
