import ms from 'ms';
import * as service from './auth.service.js';
import ApiResponse from '../../common/utils/apiResponse.utils.js';
import env from '../../common/config/env.config.js';
import { API_PREFIX } from '../../common/config/constants.config.js';

const REFRESH_COOKIE = 'refreshToken';

const clearCookieOptions = {
    httpOnly: true,
    secure: env.isProd || env.COOKIE_SAME_SITE === 'none',
    sameSite: env.COOKIE_SAME_SITE,
    path: `${API_PREFIX}/auth`,
};
const refreshCookieOptions = {
    ...clearCookieOptions,
    maxAge: ms(env.JWT_REFRESH_EXPIRES_IN),
};

async function register(req, res) {
    const user = await service.register(req.body);
    ApiResponse.created(
        res,
        'Registration successful. Please check your email to verify your account.',
        user
    );
}

async function login(req, res) {
    const { user, accessToken, refreshToken } = await service.login(req.body);
    res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
    ApiResponse.ok(res, 'Login successful', { user, accessToken });
}

async function logout(req, res) {
    await service.logout(req.cookies[REFRESH_COOKIE]);
    res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
    ApiResponse.ok(res, 'Logout successful');
}

async function verifyEmail(req, res) {
    const user = await service.verifyEmail(req.params.token);
    ApiResponse.ok(res, 'Email verified successfully', user);
}

async function resendVerification(req, res) {
    await service.resendVerification(req.body);
    ApiResponse.ok(
        res,
        'If the account exists and is unverified, a new verification email has been sent'
    );
}

async function refresh(req, res) {
    const { accessToken, refreshToken } = await service.refresh(
        req.cookies[REFRESH_COOKIE]
    );
    res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
    ApiResponse.ok(res, 'Token refreshed', { accessToken });
}

async function forgotPassword(req, res) {
    await service.forgotPassword(req.body);
    ApiResponse.ok(
        res,
        'If an account exists for this email, a password reset link has been sent'
    );
}

async function resetPassword(req, res) {
    const user = await service.resetPassword(req.params.token, req.body);
    res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
    ApiResponse.ok(res, 'Password reset successful', user);
}

async function getMe(req, res) {
    const user = await service.getMe(req.user.id);
    ApiResponse.ok(res, 'User fetched successfully', user);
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
