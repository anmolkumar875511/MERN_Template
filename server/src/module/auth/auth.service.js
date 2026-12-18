import User from './auth.model.js';
import ApiError from '../../common/utils/apiError.utils.js';
import * as tokenServices from '../../common/utils/token.utils.js';

async function register({ fName, lName, email, password, role }) {
    const alreadyExistedUser = await User.findOne({ email });
    if (alreadyExistedUser) {
        throw ApiError.conflict('User already exists');
    }
    const token = tokenServices.generateVerificationToken();
    const hashedToken = tokenServices.hashToken(token);

    const user = await User.create({
        fName: fName,
        lName: lName,
        email: email,
        password: password,
        role: role,
        verificationToken: hashedToken,
    });

    // Send email for verification

    return {
        fName: user.fName,
        lName: user.lName,
        email: user.email,
        role: user.role,
    };
}

async function login({ email, password }) {
    const user = await User.findOne({ email }).select(
        '+password +refreshToken'
    );
    if (!user) {
        throw ApiError.notFound('User not found');
    }

    const isMatched = await user.comparePassword(password);
    if (!isMatched) {
        throw ApiError.unAuthorized('Invalid email or password');
    }

    const accessToken = tokenServices.generateAccessToken({ id: user._id });
    const refreshToken = tokenServices.generateRefreshToken({ id: user._id });
    const hashedRefreshToken = tokenServices.hashToken(refreshToken);

    user.refreshToken = hashedRefreshToken;
    await user.save({ validateBeforeSave: false });

    return {
        user: {
            fName: user.fName,
            lName: user.lName,
            email: user.email,
            role: user.role,
        },
        accessToken: accessToken,
        refreshToken: refreshToken,
    };
}

async function logout(id) {
    await User.findByIdAndUpdate(id, { refreshToken: null });
}
