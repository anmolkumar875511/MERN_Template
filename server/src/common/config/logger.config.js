import pino from 'pino';
import env from './env.config.js';

const logger = pino({
    level: env.isTest ? 'silent' : env.LOG_LEVEL,
    redact: {
        paths: [
            'req.headers.authorization',
            'req.headers.cookie',
            'res.headers["set-cookie"]',
        ],
        censor: '[REDACTED]',
    },
    transport: env.isDev
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined,
});

export default logger;
