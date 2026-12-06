import express from 'express';
import { AppError } from '../../helpers/errors';
import { createList, deleteListById, getLists, getNextListOrder, updateListById } from '../../db/tasks/lists';
import { unassignListFromTasks } from '../../db/tasks/tasks';

export const createNewList = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { name, icon, color } = req.body;
        const creator = req.identity!._id;

        const order = await getNextListOrder(creator);
        const list = await createList({
            name,
            icon,
            color,
            order,
            creator,
        });

        return res.status(201).json(list);
    } catch (error) {
        return next(error);
    }
};

export const getAllLists = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const creator = req.identity!._id;
        const lists = await getLists(creator);
        return res.status(200).json(lists);
    } catch (error) {
        return next(error);
    }
};

export const updateList = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        const { name, icon, color, order } = req.body;

        const updates: Record<string, unknown> = {};
        if (name !== undefined) updates.name = name;
        if (icon !== undefined) updates.icon = icon;
        if (color !== undefined) updates.color = color;
        if (order !== undefined) updates.order = order;

        const updatedList = await updateListById(id, updates);
        if (!updatedList) {
            return next(new AppError(404, 'NOT_FOUND', 'Lista no encontrada'));
        }

        return res.status(200).json(updatedList);
    } catch (error) {
        return next(error);
    }
};

export const deleteList = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        await unassignListFromTasks(id);
        await deleteListById(id);

        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
};
