import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { pinoHttp } from 'pino-http';
import { randomUUID } from 'crypto';
import env from './common/config/env.config.js';
import logger from './common/config/logger.config.js';
import { API_PREFIX } from './common/config/constants.config.js';
import { globalLimiter } from './common/middleware/rateLimit.middleware.js';
import notFound from './common/middleware/notFound.middleware.js';
import errorHandler from './common/middleware/error.middleware.js';
import routes from './routes.js';

const app = express();

app.set('trust proxy', env.TRUST_PROXY);

app.use(
    pinoHttp({
        logger,
        genReqId: (req, res) => {
            const id = req.headers['x-request-id'] ?? randomUUID();
            res.setHeader('x-request-id', id);
            return id;
        },
        autoLogging: {
            ignore: (req) => req.url.startsWith(`${API_PREFIX}/health`),
        },
    })
);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
app.use(globalLimiter);

app.use(API_PREFIX, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
