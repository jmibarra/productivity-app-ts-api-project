import express from 'express';
import { SortOrder } from 'mongoose';
import { AppError } from '../../helpers/errors';
import {
    createTask,
    deleteTaskById,
    getTaskCountByCreatorAndList,
    getTasksByCreator,
    getTasksByCreatorAndList,
    getTasksCountByCreator,
    updateTaskById,
} from '../../db/tasks/tasks';

export const createNewTask = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { title, description, completed, color, priority, dueDate, list, labels } = req.body;
        const creator = req.identity!._id;

        const task = await createTask({
            title,
            description,
            completed,
            color,
            creator,
            dueDate: dueDate ?? undefined,
            priority,
            list: list ?? null,
            labels,
        });

        return res.status(201).json(task);
    } catch (error) {
        return next(error);
    }
};

export const getAllTasks = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const creator = req.identity!._id;
        const limit = Number(req.query.limit ?? 10);
        const page = Number(req.query.page ?? 1);
        const sortBy = String(req.query.sortBy ?? 'createdAt');
        const sortDirection: SortOrder = req.query.sortDirection === 'asc' ? 1 : -1;

        const [totalCount, tasks] = await Promise.all([
            getTasksCountByCreator(creator),
            getTasksByCreator(creator, limit, page, sortBy, sortDirection),
        ]);

        return res.status(200).json({ tasks, count: totalCount });
    } catch (error) {
        return next(error);
    }
};

export const getAllListTasks = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const creator = req.identity!._id;
        const { listId } = req.params;
        const limit = Number(req.query.limit ?? 10);
        const page = Number(req.query.page ?? 1);
        const sortBy = String(req.query.sortBy ?? 'createdAt');
        const sortDirection: SortOrder = req.query.sortDirection === 'asc' ? 1 : -1;

        const [totalCount, tasks] = await Promise.all([
            getTaskCountByCreatorAndList(creator, listId),
            getTasksByCreatorAndList(creator, listId, limit, page, sortBy, sortDirection),
        ]);

        return res.status(200).json({ tasks, count: totalCount });
    } catch (error) {
        return next(error);
    }
};

export const getTask = async (_req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const task = res.locals.task;
        if (!task) {
            return next(new AppError(404, 'NOT_FOUND', 'Tarea no encontrada'));
        }
        return res.status(200).json(task);
    } catch (error) {
        return next(error);
    }
};

export const updateTask = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        const { title, description, completed, color, dueDate, priority, list, labels } = req.body;

        const updates: Record<string, unknown> = {};
        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (completed !== undefined) updates.completed = completed;
        if (color !== undefined) updates.color = color;
        if (dueDate !== undefined) updates.dueDate = dueDate;
        if (priority !== undefined) updates.priority = priority;
        if (list !== undefined) updates.list = list;
        if (labels !== undefined) updates.labels = labels;

        const updatedTask = await updateTaskById(id, updates);
        if (!updatedTask) {
            return next(new AppError(404, 'NOT_FOUND', 'Tarea no encontrada'));
        }

        return res.status(200).json(updatedTask);
    } catch (error) {
        return next(error);
    }
};

export const deleteTask = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        await deleteTaskById(id);
        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
};
