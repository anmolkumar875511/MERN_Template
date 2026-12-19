import mongoose from 'mongoose';
import env from './env.config.js';
import logger from './logger.config.js';

mongoose.connection.on('disconnected', () =>
    logger.warn('MongoDB disconnected')
);
mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
mongoose.connection.on('error', (err) =>
    logger.error({ err }, 'MongoDB error')
);

async function connectDB() {
    const { connection } = await mongoose.connect(env.MONGODB_URI, {
        dbName: env.DB_NAME,
        serverSelectionTimeoutMS: 5000,
    });
    logger.info(`MongoDB connected (database: ${connection.name})`);
}

async function disconnectDB() {
    await mongoose.disconnect();
}

export { connectDB, disconnectDB };
