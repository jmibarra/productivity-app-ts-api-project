import express from 'express';
import { verifyAccessToken } from '../helpers';
import { AppError } from '../helpers/errors';
import { getUserById, serializeUser } from '../db/users';
import { getNoteById } from '../db/notes';

export const ACCESS_COOKIE_NAME = 'PROD-APP-ACCESS';
export const REFRESH_COOKIE_NAME = 'PROD-APP-REFRESH';

/**
 * Extrae el token de acceso desde Authorization: Bearer o la cookie HttpOnly de Web.
 */
const extractAccessToken = (req: express.Request): string | undefined => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }
    return req.cookies?.[ACCESS_COOKIE_NAME];
};

/**
 * Verifica el JWT de acceso y adjunta el usuario autenticado en req.identity.
 */
export const isAuthenticated = async (
    req: express.Request,
    _res: express.Response,
    next: express.NextFunction
) => {
    try {
        const token = extractAccessToken(req);
        if (!token) {
            return next(new AppError(401, 'UNAUTHORIZED', 'Sesión no autenticada'));
        }

        const payload = verifyAccessToken(token);
        const existingUser = await getUserById(payload.sub);

        if (!existingUser) {
            return next(new AppError(401, 'UNAUTHORIZED', 'Usuario de sesión inexistente'));
        }

        req.identity = serializeUser(existingUser);
        return next();
    } catch (error) {
        return next(error);
    }
};

/**
 * Verifica que el usuario autenticado sea el dueño del recurso de usuario solicitado.
 */
export const isOwner = (req: express.Request, _res: express.Response, next: express.NextFunction) => {
    const { id } = req.params;
    const currentUserId = req.identity?._id;

    if (!currentUserId) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Sesión no autenticada'));
    }

    if (currentUserId !== id) {
        return next(new AppError(403, 'FORBIDDEN', 'No tienes permiso sobre este usuario'));
    }

    return next();
};

/**
 * Verifica la existencia y propiedad de la nota y la almacena en res.locals.note.
 */
export const isNoteOwner = async (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
) => {
    try {
        const { id } = req.params;
        const currentUserId = req.identity?._id;

        if (!currentUserId) {
            return next(new AppError(401, 'UNAUTHORIZED', 'Sesión no autenticada'));
        }

        const note = await getNoteById(id);
        if (!note) {
            return next(new AppError(404, 'NOT_FOUND', 'Nota no encontrada'));
        }

        if (currentUserId !== note.creator.toString()) {
            return next(new AppError(403, 'FORBIDDEN', 'No tienes permiso sobre esta nota'));
        }

        res.locals.note = note;
        return next();
    } catch (error) {
        return next(error);
    }
};
