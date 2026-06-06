require('dotenv').config();

const http = require('http');
const app = require('./app');
const { initSocket } = require('./socket');

const PORT = Number(process.env.PORT) || 5000;

let httpServer = null;
let io = null;

/**
 * Creates one HTTP server, attaches Socket.io, and listens on PORT.
 * Singleton guard ensures only one listener is active.
 */
const startServer = () => {
  if (httpServer?.listening) {
    console.warn(`Server is already running on port ${PORT}`);
    return { httpServer, io };
  }

  httpServer = http.createServer(app);
  io = initSocket(httpServer);

  httpServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use.`);
      console.error('Stop the other process or set a different PORT in .env');
      process.exit(1);
    }

    throw err;
  });

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);

    httpServer.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));

  return { httpServer, io };
};

module.exports = { startServer };
