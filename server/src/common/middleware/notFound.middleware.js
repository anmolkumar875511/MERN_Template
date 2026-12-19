import ApiError from '../utils/apiError.utils.js';

function notFound(req, _res, next) {
    next(
        ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`)
    );
}

export default notFound;
