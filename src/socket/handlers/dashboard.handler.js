const tickets = require('../../data/tickets');
const { getLockStatus } = require('../../services/ticketLocks');
const log = require('../../services/logger');

/**
 * Registers dashboard socket handlers.
 *
 * join_dashboard — sends the full ticket list and current lock state
 *                  to the requesting client only (socket.emit).
 */
const registerDashboardHandlers = (socket) => {
  socket.on('join_dashboard', () => {
    log.dashboardJoin(socket.id);

    socket.emit('tickets', tickets);
    socket.emit('lock_status', getLockStatus());
  });
};

module.exports = { registerDashboardHandlers };
