import bcrypt from 'bcryptjs';
import User from './auth.model.js';
import ApiError from '../../common/utils/apiError.utils.js';
import * as tokenServices from '../../common/utils/token.utils.js';
import {
    RESET_PASSWORD_TIME,
    VERIFICATION_TOKEN_TIME,
} from '../../common/config/constants.config.js';
import * as emailService from '../../common/config/email.config.js';
import logger from '../../common/config/logger.config.js';

const DUMMY_PASSWORD_HASH =
    '$2b$12$ptGcYupQ4F5UgNwK7/0Ape3gqy2Xi9P3goPoWJM/9K34PNj4cbYj2';

const minutesFromNow = (minutes) => new Date(Date.now() + minutes * 60 * 1000);

function issueTokens(userId) {
    const refreshToken = tokenServices.generateRefreshToken({ id: userId });
    return {
        accessToken: tokenServices.generateAccessToken({ id: userId }),
        refreshToken,
        hashedRefreshToken: tokenServices.hashToken(refreshToken),
    };
}

async function register({ fName, lName, email, password }) {
    if (await User.exists({ email })) {
        throw ApiError.conflict('User already exists');
    }

    const token = tokenServices.generateVerificationToken();
    const user = await User.create({
        fName,
        lName,
        email,
        password,
        verificationToken: tokenServices.hashToken(token),
        verificationTokenExpires: minutesFromNow(VERIFICATION_TOKEN_TIME),
    });

    try {
        await emailService.sendVerificationEmail(email, token);
    } catch {
        throw ApiError.serverError(
            'Account created but the verification email could not be sent. Please request a new one.'
        );
    }

    return user.toJSON();
}

async function login({ email, password }) {
    const user = await User.findOne({ email }).select('+password');

    const isMatched = await bcrypt.compare(
        password,
        user?.password ?? DUMMY_PASSWORD_HASH
    );
    if (!user || !isMatched) {
        throw ApiError.unauthorized('Invalid email or password');
    }
    if (!user.isVerified) {
        throw ApiError.forbidden('Please verify your email before logging in');
    }

    const { accessToken, refreshToken, hashedRefreshToken } = issueTokens(
        user._id
    );
    await User.updateOne(
        { _id: user._id },
        { refreshToken: hashedRefreshToken }
    );

    return { user: user.toJSON(), accessToken, refreshToken };
}

async function logout(refreshToken) {
    if (!refreshToken) return;
    try {
        const { id } = tokenServices.verifyRefreshToken(refreshToken);
        await User.updateOne(
            { _id: id, refreshToken: tokenServices.hashToken(refreshToken) },
            { $unset: { refreshToken: 1 } }
        );
    } catch {
        return;
    }
}

async function verifyEmail(token) {
    const user = await User.findOneAndUpdate(
        {
            verificationToken: tokenServices.hashToken(token),
            verificationTokenExpires: { $gt: new Date() },
        },
        {
            $set: { isVerified: true },
            $unset: { verificationToken: 1, verificationTokenExpires: 1 },
        },
        { new: true }
    );
    if (!user) {
        throw ApiError.badRequest('Invalid or expired verification link');
    }
    return user.toJSON();
}

async function resendVerification({ email }) {
    const user = await User.findOne({ email });
    if (!user || user.isVerified) return;

    const token = tokenServices.generateVerificationToken();
    await User.updateOne(
        { _id: user._id },
        {
            verificationToken: tokenServices.hashToken(token),
            verificationTokenExpires: minutesFromNow(VERIFICATION_TOKEN_TIME),
        }
    );
    try {
        await emailService.sendVerificationEmail(email, token);
    } catch (err) {
        logger.error({ err }, 'Could not resend verification email');
    }
}

async function refresh(refreshToken) {
    if (!refreshToken) {
        throw ApiError.unauthorized('Refresh token missing');
    }
    const { id } = tokenServices.verifyRefreshToken(refreshToken);

    const next = issueTokens(id);
    const user = await User.findOneAndUpdate(
        { _id: id, refreshToken: tokenServices.hashToken(refreshToken) },
        { refreshToken: next.hashedRefreshToken }
    );
    if (!user) {
        await User.updateOne({ _id: id }, { $unset: { refreshToken: 1 } });
        throw ApiError.unauthorized('Invalid refresh token');
    }

    return { accessToken: next.accessToken, refreshToken: next.refreshToken };
}

async function forgotPassword({ email }) {
    const user = await User.findOne({ email });
    if (!user) return;

    const token = tokenServices.generateVerificationToken();
    await User.updateOne(
        { _id: user._id },
        {
            resetPasswordToken: tokenServices.hashToken(token),
            resetPasswordTokenExpires: minutesFromNow(RESET_PASSWORD_TIME),
        }
    );
    try {
        await emailService.sendResetPasswordEmail(email, token);
    } catch (err) {
        logger.error({ err }, 'Could not send reset password email');
    }
}

async function resetPassword(token, { password }) {
    const user = await User.findOne({
        resetPasswordToken: tokenServices.hashToken(token),
        resetPasswordTokenExpires: { $gt: new Date() },
    }).select(
        '+password +resetPasswordToken +resetPasswordTokenExpires +refreshToken'
    );
    if (!user) {
        throw ApiError.badRequest('Invalid or expired reset link');
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordTokenExpires = undefined;
    user.refreshToken = undefined; // sign out of every session
    await user.save();

    return user.toJSON();
}

async function getMe(id) {
    const user = await User.findById(id);
    if (!user) {
        throw ApiError.notFound('User not found');
    }
    return user.toJSON();
}

export {
    register,
    login,
    logout,
    verifyEmail,
    resendVerification,
    refresh,
    forgotPassword,
    resetPassword,
    getMe,
};
