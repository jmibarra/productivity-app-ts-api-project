import express from 'express';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import router from './router';
import { getAllowedOrigins } from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import { AppError } from './helpers/errors';

/**
 * Construye la instancia de Express sin efectos secundarios de arranque para facilitar pruebas con Supertest.
 */
export const createApp = () => {
    const app = express();
    const allowedOrigins = getAllowedOrigins();

    app.set('trust proxy', 1);
    app.use(helmet());
    app.use(
        cors({
            origin: (origin, callback) => {
                // Clientes nativos móviles o herramientas CLI pueden omitir el header Origin
                if (!origin || allowedOrigins.includes(origin)) {
                    return callback(null, true);
                }
                return callback(new AppError(403, 'FORBIDDEN', 'Origen no permitido por CORS'));
            },
            credentials: true,
        })
    );

    app.use(compression());
    app.use(cookieParser());
    app.use(express.json({ limit: '100kb' }));

    app.get('/health', (_req, res) => {
        return res.status(200).json({
            status: 'ok',
            database: mongoose.connection.name || null,
        });
    });

    app.use('/', router());
    app.use(errorHandler);

    return app;
};
