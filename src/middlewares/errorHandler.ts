import express from 'express';
import { ZodError } from 'zod';
import { Error as MongooseError } from 'mongoose';
import jwt from 'jsonwebtoken';
import { AppError, ErrorCode } from '../helpers/errors';

interface ErrorResponseBody {
    error: {
        code: ErrorCode;
        message: string;
        details?: unknown;
    };
}

/**
 * Middleware centralizado que normaliza todos los errores HTTP de la API.
 */
export const errorHandler = (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
) => {
    // Error controlado de aplicación
    if (err instanceof AppError) {
        const body: ErrorResponseBody = {
            error: {
                code: err.code,
                message: err.message,
                ...(err.details !== undefined ? { details: err.details } : {}),
            },
        };
        return res.status(err.statusCode).json(body);
    }

    // Errores de validación de esquemas Zod
    if (err instanceof ZodError) {
        return res.status(400).json({
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Datos de entrada inválidos',
                details: err.flatten(),
            },
        });
    }

    // Identificadores ObjectId inválidos en Mongoose
    if (err instanceof MongooseError.CastError) {
        return res.status(400).json({
            error: {
                code: 'VALIDATION_ERROR',
                message: `Identificador inválido para ${err.path}`,
            },
        });
    }

    // Violaciones de índice único en MongoDB (código 11000)
    if (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: number }).code === 11000) {
        return res.status(409).json({
            error: {
                code: 'CONFLICT',
                message: 'El recurso ya existe',
            },
        });
    }

    // Errores de verificación o expiración de JWT
    if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
        return res.status(401).json({
            error: {
                code: 'UNAUTHORIZED',
                message: 'Token de sesión inválido o expirado',
            },
        });
    }

    console.error('Unhandled error:', err);
    return res.status(500).json({
        error: {
            code: 'INTERNAL_ERROR',
            message: 'Error interno del servidor',
        },
    });
};
