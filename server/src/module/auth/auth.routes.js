import { Router } from 'express';
import * as controller from './auth.controller.js';
import * as dto from './auth.dto.js';
import { authenticate } from './auth.middleware.js';
import validate from '../../common/middleware/validate.middleware.js';
import { authLimiter } from '../../common/middleware/rateLimit.middleware.js';

const router = Router();

router.post(
    '/register',
    authLimiter,
    validate(dto.registerSchema),
    controller.register
);
router.post('/login', authLimiter, validate(dto.loginSchema), controller.login);
router.post('/logout', controller.logout);
router.post('/refresh', controller.refresh);

router.post(
    '/verify-email/:token',
    validate(dto.tokenParamSchema, 'params'),
    controller.verifyEmail
);
router.post(
    '/resend-verification',
    authLimiter,
    validate(dto.emailOnlySchema),
    controller.resendVerification
);

router.post(
    '/forgot-password',
    authLimiter,
    validate(dto.emailOnlySchema),
    controller.forgotPassword
);
router.post(
    '/reset-password/:token',
    authLimiter,
    validate(dto.tokenParamSchema, 'params'),
    validate(dto.resetPasswordSchema),
    controller.resetPassword
);

router.get('/me', authenticate, controller.getMe);

export default router;
