import express from 'express';
import { AppError } from '../helpers/errors';
import { getHabitById } from '../db/habits/habits';

/**
 * Verifica la existencia y propiedad del hábito y lo almacena en res.locals.habit.
 */
export const isHabitOwner = async (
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

        const habit = await getHabitById(id);
        if (!habit) {
            return next(new AppError(404, 'NOT_FOUND', 'Hábito no encontrado'));
        }

        if (currentUserId !== habit.creator.toString()) {
            return next(new AppError(403, 'FORBIDDEN', 'No tienes permiso sobre este hábito'));
        }

        res.locals.habit = habit;
        return next();
    } catch (error) {
        return next(error);
    }
};
