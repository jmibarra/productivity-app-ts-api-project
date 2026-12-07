import express from 'express';
import { AppError } from '../../helpers/errors';
import {
    createFolder,
    deleteFolderById,
    getFolders,
    getNextFolderOrder,
    updateFolderById,
} from '../../db/tasks/folders';
import { unassignFolderFromLists } from '../../db/tasks/lists';

export const createNewFolder = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { name, color } = req.body;
        const creator = req.identity!._id;

        const order = await getNextFolderOrder(creator);
        const folder = await createFolder({
            name,
            color,
            order,
            creator,
        });

        return res.status(201).json(folder);
    } catch (error) {
        return next(error);
    }
};

export const getAllFolders = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const creator = req.identity!._id;
        const folders = await getFolders(creator);
        return res.status(200).json(folders);
    } catch (error) {
        return next(error);
    }
};

export const updateFolder = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        const { name, color, order } = req.body;

        const updates: Record<string, unknown> = {};
        if (name !== undefined) updates.name = name;
        if (color !== undefined) updates.color = color;
        if (order !== undefined) updates.order = order;

        const updatedFolder = await updateFolderById(id, updates);
        if (!updatedFolder) {
            return next(new AppError(404, 'NOT_FOUND', 'Carpeta no encontrada'));
        }

        return res.status(200).json(updatedFolder);
    } catch (error) {
        return next(error);
    }
};

export const deleteFolder = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        // Las listas contenidas pasan a la raíz (sin carpeta) antes de borrar la carpeta
        await unassignFolderFromLists(id);
        await deleteFolderById(id);

        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
};
