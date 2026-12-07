import express from 'express';
import { AppError } from '../helpers/errors';
import { deleteUserById, serializeUser, updateUserById } from '../db/users';
import { deleteSessionsByUserId } from '../db/sessions';
import { deleteFoldersByCreator } from '../db/tasks/folders';
import { deleteListsByCreator } from '../db/tasks/lists';
import { deleteTasksByCreator } from '../db/tasks/tasks';
import { deleteNotesByCreator } from '../db/notes';
import { deleteHabitsByCreator, getHabitsIdsByCreator } from '../db/habits/habits';
import { deleteHabitRecordsByHabitIds } from '../db/habits/habit_records';
import { clearAuthCookies } from './authentication';

export const updateUser = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        const { username, fullName } = req.body;

        const updates: Record<string, string> = {};
        if (username !== undefined) updates.username = username;
        if (fullName !== undefined) updates.fullName = fullName;

        const updatedUser = await updateUserById(id, updates);
        if (!updatedUser) {
            return next(new AppError(404, 'NOT_FOUND', 'Usuario no encontrado'));
        }

        return res.status(200).json({ user: serializeUser(updatedUser) });
    } catch (error) {
        return next(error);
    }
};

export const deleteUser = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;

        const habitIds = await getHabitsIdsByCreator(id);
        await Promise.all([
            habitIds.length > 0 ? deleteHabitRecordsByHabitIds(habitIds) : Promise.resolve(),
            deleteHabitsByCreator(id),
            deleteTasksByCreator(id),
            deleteListsByCreator(id),
            deleteFoldersByCreator(id),
            deleteNotesByCreator(id),
            deleteSessionsByUserId(id),
        ]);

        const deletedUser = await deleteUserById(id);
        if (!deletedUser) {
            return next(new AppError(404, 'NOT_FOUND', 'Usuario no encontrado'));
        }

        clearAuthCookies(res);
        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
};
