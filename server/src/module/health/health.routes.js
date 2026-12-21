import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/', (_req, res) => {
    res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

router.get('/ready', (_req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(dbConnected ? 200 : 503).json({
        status: dbConnected ? 'ready' : 'not_ready',
        db: dbConnected ? 'connected' : 'disconnected',
    });
});

export default router;
