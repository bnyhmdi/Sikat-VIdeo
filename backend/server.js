/**
 * SikatVideo - Server Entry Point & Process Lifecycle
 */

const app = require('./src/app');
const config = require('./src/config');
const logger = require('./src/utils/logger');
const { setup: setupBinary } = require('./scripts/download-ytdlp');

async function bootstrap() {
  try {
    // Ensure yt-dlp binary is present
    await setupBinary().catch((err) => {
      logger.warn('⚠️ Auto-download binary warning:', err.message);
    });

    const server = app.listen(config.port, () => {
      logger.info('====================================================');
      logger.info(`🚀 SikatVideo Backend API running on port ${config.port}`);
      logger.info(`🌐 Environment: ${config.nodeEnv}`);
      logger.info(`🔗 Local URL: http://localhost:${config.port}`);
      logger.info(`✨ Ready to serve requests from: ${config.frontendUrl}`);
      logger.info('====================================================');
    });

    // Graceful Shutdown Handlers
    function gracefulShutdown(signal) {
      logger.info(`🛑 Received ${signal}. Starting graceful shutdown...`);
      server.close(() => {
        logger.info('👋 HTTP server closed cleanly. Exiting process.');
        process.exit(0);
      });

      // Force exit after 10 seconds timeout
      setTimeout(() => {
        logger.error('⚠️ Forcefully terminating process after shutdown timeout.');
        process.exit(1);
      }, 10000);
    }

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Promise Rejection:', reason);
    });

    process.on('uncaughtException', (err) => {
      logger.error('Uncaught Exception:', err);
      // Give logger time to write before exit if critical
      setTimeout(() => process.exit(1), 500);
    });
  } catch (err) {
    logger.error('Fatal error during server bootstrap:', err);
    process.exit(1);
  }
}

bootstrap();
