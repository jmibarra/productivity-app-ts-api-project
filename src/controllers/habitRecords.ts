import express from 'express';
import { AppError } from '../helpers/errors';
import {
    createHabitRecord,
    getHabitRecordByHabitIdAndDateRange,
    getHabitRecordById,
    updateHabitRecordById,
} from '../db/habits/habit_records';

export const createNewHabitRecord = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { date, progress, notes } = req.body;
        const habit = res.locals.habit;

        if (!habit) {
            return next(new AppError(404, 'NOT_FOUND', 'Hábito no encontrado'));
        }

        const habitRecord = await createHabitRecord({
            habit_id: habit._id,
            date,
            progress,
            notes,
        });

        return res.status(201).json(habitRecord);
    } catch (error) {
        return next(error);
    }
};

export const getHabitRecordDateRange = async (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
) => {
    try {
        const habit = res.locals.habit;
        if (!habit) {
            return next(new AppError(404, 'NOT_FOUND', 'Hábito no encontrado'));
        }

        const { startDate, endDate } = req.params;
        const habitRecords = await getHabitRecordByHabitIdAndDateRange(habit._id, startDate, endDate);
        return res.status(200).json(habitRecords);
    } catch (error) {
        return next(error);
    }
};

export const updateHabitRecord = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const habit = res.locals.habit;
        const { habitRecordId } = req.params;
        const { date, progress, notes } = req.body;

        if (!habit) {
            return next(new AppError(404, 'NOT_FOUND', 'Hábito no encontrado'));
        }

        const existingRecord = await getHabitRecordById(habitRecordId);
        // Evita IDOR verificando que el registro pertenezca explícitamente al hábito de la ruta
        if (!existingRecord || existingRecord.habit_id.toString() !== habit._id.toString()) {
            return next(new AppError(404, 'NOT_FOUND', 'Registro de hábito no encontrado'));
        }

        const updates: Record<string, unknown> = {};
        if (date !== undefined) updates.date = date;
        if (progress !== undefined) updates.progress = progress;
        if (notes !== undefined) updates.notes = notes;

        const updatedRecord = await updateHabitRecordById(habitRecordId, updates);
        return res.status(200).json(updatedRecord);
    } catch (error) {
        return next(error);
    }
};
