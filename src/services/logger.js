/**
 * Lightweight structured console logger for Track B events.
 */
const log = {
  connect: (socketId) => {
    console.log(`[connect] Client connected | socketId=${socketId}`);
  },

  dashboardJoin: (socketId) => {
    console.log(`[dashboard] Client joined dashboard | socketId=${socketId}`);
  },

  lock: (ticketId, agentName, socketId) => {
    console.log(
      `[lock] Ticket locked | ticketId=${ticketId} agent=${agentName} socketId=${socketId}`,
    );
  },

  lockFailed: (ticketId, socketId) => {
    console.log(
      `[lock] Lock failed — already locked | ticketId=${ticketId} socketId=${socketId}`,
    );
  },

  unlock: (ticketId, socketId) => {
    console.log(
      `[unlock] Ticket unlocked | ticketId=${ticketId} socketId=${socketId}`,
    );
  },

  disconnect: (socketId, reason) => {
    console.log(
      `[disconnect] Client disconnected | socketId=${socketId} reason=${reason}`,
    );
  },

  ghostUnlock: (socketId, ticketIds) => {
    if (ticketIds.length === 0) {
      return;
    }

    console.log(
      `[ghost-unlock] Released ${ticketIds.length} ticket(s) | socketId=${socketId} tickets=[${ticketIds.join(', ')}]`,
    );
  },
};

module.exports = log;
