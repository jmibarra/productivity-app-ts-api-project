import express from 'express';
import { AppError } from '../../helpers/errors';
import {
    createList,
    deleteListById,
    getLists,
    getNextListOrder,
    reorderListsBulk,
    updateListById,
} from '../../db/tasks/lists';
import { getFolderById } from '../../db/tasks/folders';
import { unassignListFromTasks } from '../../db/tasks/tasks';

/**
 * Valida que una carpeta destino exista y pertenezca al usuario autenticado.
 */
const assertFolderOwnership = async (folderId: string, creatorId: string) => {
    const folder = await getFolderById(folderId);
    if (!folder) {
        throw new AppError(404, 'NOT_FOUND', 'Carpeta no encontrada');
    }
    if (folder.creator.toString() !== creatorId) {
        throw new AppError(403, 'FORBIDDEN', 'No tienes permiso sobre esta carpeta');
    }
};

export const createNewList = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { name, icon, color, folder } = req.body;
        const creator = req.identity!._id;

        if (folder) {
            await assertFolderOwnership(folder, creator);
        }

        const order = await getNextListOrder(creator);
        const list = await createList({
            name,
            icon,
            color,
            folder: folder ?? null,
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
        const { name, icon, color, order, folder } = req.body;
        const creator = req.identity!._id;

        if (folder) {
            await assertFolderOwnership(folder, creator);
        }

        const updates: Record<string, unknown> = {};
        if (name !== undefined) updates.name = name;
        if (icon !== undefined) updates.icon = icon;
        if (color !== undefined) updates.color = color;
        if (order !== undefined) updates.order = order;
        if (folder !== undefined) updates.folder = folder;

        const updatedList = await updateListById(id, updates);
        if (!updatedList) {
            return next(new AppError(404, 'NOT_FOUND', 'Lista no encontrada'));
        }

        return res.status(200).json(updatedList);
    } catch (error) {
        return next(error);
    }
};

export const reorderLists = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const creator = req.identity!._id;
        const items: Array<{ id: string; order: number; folder: string | null }> = req.body.items;

        const uniqueFolderIds = Array.from(new Set(items.map((item) => item.folder).filter(Boolean))) as string[];
        await Promise.all(uniqueFolderIds.map((folderId) => assertFolderOwnership(folderId, creator)));

        await reorderListsBulk(creator, items);
        const lists = await getLists(creator);

        return res.status(200).json(lists);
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
