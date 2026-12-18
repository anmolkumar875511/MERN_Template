import User from './auth.model.js';
import ApiError from '../../common/utils/apiError.utils.js';
import { verifyAccessToken } from '../../common/utils/token.utils.js';

async function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader.split(' ')[1];
    if (!authHeader.startsWith('Bearer') && token) {
        throw ApiError.unAuthorized('Unauthenticated user');
    }
    const data = verifyAccessToken(token);
    const user = await User.findById(data.id).select('+isVerified');
    if (!user) {
        throw ApiError.unAuthorized('Unauthenticated user');
    }
    if (!user.isVerified) {
        throw ApiError.unAuthorized('Unverified user');
    }
    req.user = {
        id: user._id,
        fname: user.fName,
        lname: user.lName,
        email: user.email,
        role: user.role,
    };
    next();
}

function authorize(...roles) {
    return async (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            throw ApiError.forbidden('Unauthorized user');
        }
        next();
    };
}

export { authenticate, authorize };
