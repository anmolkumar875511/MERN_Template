import { Router } from 'express';
import * as controller from './auth.controller.js';
import * as dto from './auth.dto.js';
import { authenticate } from './auth.middleware.js';
import validate from '../../common/middleware/validate.middleware.js';

const router = Router();

router.post('/register', validate(dto.registerSchema), controller.register);
router.post('/login', validate(dto.loginSchema), controller.login);
router.post(
    '/forgot-password',
    validate(dto.forgotPasswordSchema),
    controller.forgotPassword
);
router.post(
    '/reset-password/:token',
    validate(dto.resetPasswordSchema),
    controller.resetPassword
);
router.get('/logout', authenticate, controller.logout);
router.get('/verify/:id', controller.verifyEmail);
router.get('/refresh', controller.refresh);
router.get('/', authenticate, controller.getMe);

export default router;
