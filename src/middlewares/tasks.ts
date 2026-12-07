import express from 'express';
import { AppError } from '../helpers/errors';
import { getTaskById } from '../db/tasks/tasks';
import { getListById } from '../db/tasks/lists';
import { getFolderById } from '../db/tasks/folders';

/**
 * Verifica la existencia y propiedad de la tarea y la almacena en res.locals.task.
 */
export const isTaskOwner = async (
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

        const task = await getTaskById(id);
        if (!task) {
            return next(new AppError(404, 'NOT_FOUND', 'Tarea no encontrada'));
        }

        if (currentUserId !== task.creator.toString()) {
            return next(new AppError(403, 'FORBIDDEN', 'No tienes permiso sobre esta tarea'));
        }

        res.locals.task = task;
        return next();
    } catch (error) {
        return next(error);
    }
};

/**
 * Verifica la existencia y propiedad de la lista y la almacena en res.locals.list.
 */
export const isListOwner = async (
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

        const list = await getListById(id);
        if (!list) {
            return next(new AppError(404, 'NOT_FOUND', 'Lista no encontrada'));
        }

        if (currentUserId !== list.creator.toString()) {
            return next(new AppError(403, 'FORBIDDEN', 'No tienes permiso sobre esta lista'));
        }

        res.locals.list = list;
        return next();
    } catch (error) {
        return next(error);
    }
};

/**
 * Verifica la existencia y propiedad de la carpeta y la almacena en res.locals.folder.
 */
export const isFolderOwner = async (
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

        const folder = await getFolderById(id);
        if (!folder) {
            return next(new AppError(404, 'NOT_FOUND', 'Carpeta no encontrada'));
        }

        if (currentUserId !== folder.creator.toString()) {
            return next(new AppError(403, 'FORBIDDEN', 'No tienes permiso sobre esta carpeta'));
        }

        res.locals.folder = folder;
        return next();
    } catch (error) {
        return next(error);
    }
};
