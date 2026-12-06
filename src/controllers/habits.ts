import express from 'express';
import { AppError } from '../helpers/errors';
import {
    createHabit,
    deleteHabitById,
    getHabitsByCreator,
    getHabitsCountByCreator,
    updateHabitById,
} from '../db/habits/habits';
import { deleteHabitRecordsByHabitId } from '../db/habits/habit_records';

export const createNewHabit = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { name, description, icon, goal, frequency } = req.body;
        const creator = req.identity!._id;

        const habit = await createHabit({ name, description, icon, goal, frequency, creator });
        return res.status(201).json(habit);
    } catch (error) {
        return next(error);
    }
};

export const getAllHabits = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const creator = req.identity!._id;
        const limit = Number(req.query.limit ?? 20);
        const page = Number(req.query.page ?? 1);

        const [totalCount, habits] = await Promise.all([
            getHabitsCountByCreator(creator),
            getHabitsByCreator(creator, limit, page),
        ]);

        return res.status(200).json({ habits, count: totalCount });
    } catch (error) {
        return next(error);
    }
};

export const getHabit = async (_req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const habit = res.locals.habit;
        if (!habit) {
            return next(new AppError(404, 'NOT_FOUND', 'Hábito no encontrado'));
        }
        return res.status(200).json(habit);
    } catch (error) {
        return next(error);
    }
};

export const updateHabits = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        const { name, description, icon, goal, frequency } = req.body;

        const updates: Record<string, unknown> = {};
        if (name !== undefined) updates.name = name;
        if (description !== undefined) updates.description = description;
        if (icon !== undefined) updates.icon = icon;
        if (goal !== undefined) updates.goal = goal;
        if (frequency !== undefined) updates.frequency = frequency;

        const updatedHabit = await updateHabitById(id, updates);
        if (!updatedHabit) {
            return next(new AppError(404, 'NOT_FOUND', 'Hábito no encontrado'));
        }

        return res.status(200).json(updatedHabit);
    } catch (error) {
        return next(error);
    }
};

export const deleteHabit = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        await Promise.all([deleteHabitRecordsByHabitId(id), deleteHabitById(id)]);
        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
};
