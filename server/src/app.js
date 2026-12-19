import express, { urlencoded } from 'express';
import cookierParser from 'cookie-parser';
import authRouter from './module/auth/auth.routes.js';
import { authenticate } from './module/auth/auth.middleware';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookierParser());

app.use('/auth', authenticate);

export default app;
