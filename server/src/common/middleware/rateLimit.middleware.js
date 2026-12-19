import { rateLimit } from 'express-rate-limit';
import ApiError from '../utils/apiError.utils.js';
import env from '../config/env.config.js';

function createLimiter({ windowMs, limit }) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        skip: () => env.isTest,
        handler: (_req, _res, next) => next(ApiError.tooManyRequests()),
    });
}

const globalLimiter = createLimiter({ windowMs: 15 * 60 * 1000, limit: 300 });

const authLimiter = createLimiter({ windowMs: 15 * 60 * 1000, limit: 10 });

export { globalLimiter, authLimiter };
