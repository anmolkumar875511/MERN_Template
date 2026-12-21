import app from './src/app.js';
import env from './src/common/config/env.config.js';
import logger from './src/common/config/logger.config.js';
import { connectDB, disconnectDB } from './src/common/config/db.config.js';

let server;

async function main() {
    await connectDB();
    server = app.listen(env.PORT, () => {
        logger.info(
            `Server running at http://localhost:${env.PORT} [${env.NODE_ENV}]`
        );
    });
}

async function shutdown(signal, exitCode = 0) {
    logger.info(`${signal} received, shutting down gracefully...`);
    // Force exit if connections do not drain in time.
    setTimeout(() => process.exit(1), 10_000).unref();
    try {
        if (server) await new Promise((resolve) => server.close(resolve));
        await disconnectDB();
        process.exit(exitCode);
    } catch (err) {
        logger.error({ err }, 'Error during shutdown');
        process.exit(1);
    }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (err) => {
    logger.fatal({ err }, 'Unhandled promise rejection');
    shutdown('unhandledRejection', 1);
});
process.on('uncaughtException', (err) => {
    logger.fatal({ err }, 'Uncaught exception');
    shutdown('uncaughtException', 1);
});

main().catch((err) => {
    logger.fatal({ err }, 'Failed to start server');
    process.exit(1);
});
