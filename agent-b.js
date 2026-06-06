const { io } = require('socket.io-client');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:5000';

const socket = io(SERVER_URL, {
  reconnection: true,
  reconnectionAttempts: 5,
  timeout: 10000,
});

socket.onAny((event, ...args) => {
  console.log(`[${event}]`, JSON.stringify(args, null, 2));
});

socket.on('connect', () => {
  console.log(`[connect] Agent B connected | socketId=${socket.id}`);
  socket.emit('join_dashboard');
});

socket.on('connect_error', (err) => {
  console.error('[connect_error]', err.message);
  console.error('Make sure the server is running: npm run dev');
});

socket.on('disconnect', (reason) => {
  console.log(`[disconnect] ${reason}`);
});

process.on('SIGINT', () => {
  console.log('[exit] Agent B shutting down');
  socket.disconnect();
  process.exit(0);
});

console.log('[agent-b] Listening for broadcasts — lock/unlock from another client will appear here');
