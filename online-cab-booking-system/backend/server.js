const config = require('./config/env');
const http = require('http');
const app = require('./app');
const prisma = require('./config/db');
const { initSocket } = require('./socket/socketHandler');

const server = http.createServer(app);
initSocket(server);

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('[Database] Connected to MySQL via Prisma');

    server.listen(config.port, () => {
      console.log(`[Server] Running on http://localhost:${config.port}`);
    });
  } catch (err) {
    console.error('[Startup Error] Failed to start server:', err);
    process.exit(1);
  }
};

const shutdown = async () => {
  console.log('\n[Server] Shutting down gracefully...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
