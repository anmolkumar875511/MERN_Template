import { Router } from 'express';
import authRouter from './module/auth/auth.routes.js';
import healthRouter from './module/health/health.routes.js';

const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
// router.use('/users', userRouter);  <- register new modules here

export default router;
