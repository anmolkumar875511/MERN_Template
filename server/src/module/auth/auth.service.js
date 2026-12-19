import User from './auth.model.js';
import ApiError from '../../common/utils/apiError.utils.js';
import * as tokenServices from '../../common/utils/token.utils.js';
import { RESET_PASSWORD_TIME } from '../../common/config/constants.config.js';
import * as emailService from '../../common/config/email.config.js';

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

    await emailService.sendVerificationEmail(email, token);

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

async function verifyEmail(token) {
    const hashedToken = tokenServices.hashToken(token);
    const user = await User.findOne({ verificationToken: hashedToken }).select(
        '+verificationToken +isVerified'
    );
    if (!user) {
        throw ApiError.notFound('User not found');
    }

    user.isVerified = true;
    user.verificationToken = null;
    await user.save();

    return {
        fName: user.fName,
        lName: user.lName,
        email: user.email,
        role: user.role,
    };
}

async function refresh(token) {
    const decode = tokenServices.verifyRefreshToken(token);
    const user = await User.findById(decode.id).select('+refreshToken');
    if (!user) {
        throw ApiError.notFound('User not found');
    }

    const hashedToken = tokenServices.hashToken(token);
    if (user.refreshToken !== hashedToken) {
        throw ApiError.unAuthorized('Not a valid user');
    }

    const accessToken = tokenServices.generateAccessToken({ id: user._id });
    return { accessToken };
}

async function forgotPassword({ email }) {
    const user = await User.findOne({ email }).select(
        '+resetPasswordToken +resetPasswordTokenExpires'
    );
    if (!user) {
        throw ApiError.unAuthorized('Invalid email');
    }

    const resetToken = tokenServices.generateVerificationToken();
    const hashedToken = tokenServices.hashToken(resetToken);
    user.resetPasswordToken = hashedToken;
    user.resetPasswordTokenExpires =
        Date.now() + RESET_PASSWORD_TIME * 60 * 1000;
    await user.save();

    await emailService.sendResetPasswordEmail(email, resetToken);

    return;
}

async function resetPassword(token, { password }) {
    const hashedToken = tokenServices.hashToken(token);
    const user = await User.findOne({ resetPasswordToken: hashedToken }).select(
        '+resetPasswordToken +password'
    );
    if (!user) {
        throw ApiError.unAuthorized('Not a valid user');
    }

    user.password = password;
    await user.save();

    return {
        fName: user.fName,
        lName: user.lName,
        email: user.email,
        role: user.role,
    };
}

async function getMe(id) {
    const user = await User.findById(id);
    if (!user) {
        throw ApiError.notFound('No user found');
    }
    return user;
}

export {
    register,
    login,
    logout,
    verifyEmail,
    refresh,
    forgotPassword,
    resetPassword,
    getMe,
};
