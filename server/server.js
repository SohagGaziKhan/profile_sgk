import config from './config/app.config.js';
import logger from './logging/logger.js';
import { connectDB, disconnectDB } from './db/connectDB.js';
import { createApp } from './app.js';
import { startScheduler, stopScheduler } from './services/scheduler.service.js';

async function main() {
  await connectDB();
  const app = createApp();
  const server = app.listen(config.port, () => logger.info({ port: config.port, env: config.env }, 'Server listening'));
  startScheduler();

  let closing = false;
  const shutdown = async (signal) => {
    if (closing) return;
    closing = true;
    logger.info({ signal }, 'Shutting down gracefully');
    stopScheduler();
    const force = setTimeout(() => { logger.error('Forced shutdown after timeout'); process.exit(1); }, 15000);
    force.unref();
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (reason) => logger.error({ err: reason }, 'Unhandled promise rejection'));
process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught exception');
  process.exit(1);
});

main().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
