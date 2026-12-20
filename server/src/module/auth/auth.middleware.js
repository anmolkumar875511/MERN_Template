import User from './auth.model.js';
import ApiError from '../../common/utils/apiError.utils.js';
import { verifyAccessToken } from '../../common/utils/token.utils.js';

async function authenticate(req, _res, next) {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
        throw ApiError.unauthorized('Authentication required');
    }

    const data = verifyAccessToken(token);

    const user = await User.findById(data.id);
    if (!user) {
        throw ApiError.unauthorized('Authentication required');
    }
    if (!user.isVerified) {
        throw ApiError.forbidden('Please verify your email first');
    }

    req.user = {
        id: user._id.toString(),
        fName: user.fName,
        lName: user.lName,
        email: user.email,
        role: user.role,
    };
    next();
}

function authorize(...roles) {
    return (req, _res, next) => {
        if (!roles.includes(req.user.role)) {
            throw ApiError.forbidden('You do not have permission to do this');
        }
        next();
    };
}

export { authenticate, authorize };
