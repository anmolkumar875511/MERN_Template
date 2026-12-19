import ApiError from '../utils/apiError.utils.js';
import env from '../config/env.config.js';
import logger from '../config/logger.config.js';

function normalizeError(err) {
    if (err instanceof ApiError) return err;

    if (err.name === 'TokenExpiredError') {
        return ApiError.unauthorized('Token expired');
    }
    if (err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
        return ApiError.unauthorized('Invalid token');
    }
    if (err.name === 'ValidationError' && err.errors) {
        const errors = Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message,
        }));
        return ApiError.badRequest('Validation failed', errors);
    }
    if (err.name === 'CastError') {
        return ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
    }
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern ?? {})[0] ?? 'field';
        return ApiError.conflict(`${field} already exists`);
    }

    if (err.status >= 400 && err.status < 500) {
        return new ApiError(
            err.status,
            err.expose ? err.message : 'Bad request'
        );
    }
    return null;
}

function errorHandler(err, req, res, _next) {
    const apiError = normalizeError(err);
    const statusCode = apiError?.statusCode ?? 500;

    if (statusCode >= 500) {
        (req.log ?? logger).error({ err }, 'Unhandled error');
    }

    const body = {
        success: false,
        message: apiError?.message ?? 'Internal server error',
    };
    if (apiError?.errors) body.errors = apiError.errors;
    if (!env.isProd && statusCode >= 500) body.stack = err.stack;

    res.status(statusCode).json(body);
}

export default errorHandler;
