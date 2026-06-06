const { io } = require('socket.io-client');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:5000';

const socket = io(SERVER_URL, {
  reconnection: false,
  timeout: 10000,
});

let connected = false;

socket.onAny((event, ...args) => {
  console.log(`[${event}]`, JSON.stringify(args, null, 2));
});

socket.on('connect', () => {
  connected = true;
  console.log(`[connect] Socket ID: ${socket.id}`);

  socket.emit('join_dashboard');
  socket.emit('lock_ticket', {
    ticketId: 'TICKET-101',
    agentName: 'Diya',
  });
});

socket.on('ticket_locked', () => {
  console.log('[done] Test completed successfully');
  socket.disconnect();
  process.exit(0);
});

socket.on('connect_error', (err) => {
  console.error('[connect_error]', err.message);
  console.error('Make sure the server is running: npm run dev');
  process.exit(1);
});

socket.on('disconnect', (reason) => {
  console.log(`[disconnect] ${reason}`);
});

process.on('SIGINT', () => {
  socket.disconnect();
  process.exit(0);
});

// Exit if server never responds
setTimeout(() => {
  if (!connected) {
    console.error('[timeout] Could not connect to server');
    process.exit(1);
  }
}, 10000);
