const { io } = require('socket.io-client');

const socket = io('http://localhost:5000');

socket.onAny((event, ...args) => {
  console.log(`[${event}]`, JSON.stringify(args, null, 2));
});

socket.on('connect', () => {
  console.log(`[connect] ${socket.id}`);

  socket.emit('join_dashboard');
  socket.emit('lock_ticket', {
    ticketId: 'TICKET-101',
    agentName: 'Test Agent',
  });
});

socket.on('connect_error', (err) => {
  console.error('[connect_error]', err.message);
  process.exit(1);
});
