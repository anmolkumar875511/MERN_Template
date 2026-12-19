import * as service from './auth.service.js';
import ApiResponse from '../../common/utils/apiResponse.utils.js';

async function register(req, res) {
    const user = await service.register(req.body);
    ApiResponse.created(res, 'Registration success', user);
}

async function login(req, res) {
    const { user, accessToken, refreshToken } = await service.login(req.body);
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    ApiResponse.ok(res, 'Login success', { user, accessToken });
}

async function logout(req, res) {
    await service.logout(req.user.id);
    res.clearCookie('refreshToken');
    ApiResponse.ok(res, 'Logout success', null);
}

async function verifyEmail(req, res) {
    const user = await service.verifyEmail(req.params.token);
    ApiResponse.ok(res, 'Verification success', user);
}

async function refresh(req, res) {
    const accessToken = await service.refresh(req.cookie.refreshToken);
    ApiResponse.ok(res, 'Refresh token success', accessToken);
}

async function forgotPassword(req, res) {
    await service.forgotPassword(req.body);
    ApiResponse.ok(res, 'Email sent to reset password', null);
}

async function resetPassword(req, res) {
    const user = await service.resetPassword(req.params.token, req.body);
    ApiResponse.ok(res, 'Password reset success', user);
}

async function getMe(req, res) {
    const user = await service.getMe(req.user.id);
    ApiError.ok(res, 'User fetched success', user);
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
