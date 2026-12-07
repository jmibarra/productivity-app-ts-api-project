import express from 'express';
import { AppError } from '../helpers/errors';
import { createNote, deleteNoteById, getNotesByCreator, getNotesCountByCreator, updateNoteById } from '../db/notes';

export const createNewNote = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { title, content, favorite, color, date, labels } = req.body;
        const creator = req.identity!._id;

        const note = await createNote({
            title,
            content,
            favorite,
            color,
            creator,
            date: date ?? null,
            labels,
        });

        return res.status(201).json(note);
    } catch (error) {
        return next(error);
    }
};

export const getAllNotes = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const creator = req.identity!._id;
        const limit = Number(req.query.limit ?? 20);
        const page = Number(req.query.page ?? 1);

        const [totalCount, notes] = await Promise.all([
            getNotesCountByCreator(creator),
            getNotesByCreator(creator, limit, page),
        ]);

        return res.status(200).json({ notes, count: totalCount });
    } catch (error) {
        return next(error);
    }
};

export const updateNote = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        const { title, content, favorite, color, date, labels } = req.body;

        const updates: Record<string, unknown> = {};
        if (title !== undefined) updates.title = title;
        if (content !== undefined) updates.content = content;
        if (favorite !== undefined) updates.favorite = favorite;
        if (color !== undefined) updates.color = color;
        if (date !== undefined) updates.date = date;
        if (labels !== undefined) updates.labels = labels;

        const updatedNote = await updateNoteById(id, updates);
        if (!updatedNote) {
            return next(new AppError(404, 'NOT_FOUND', 'Nota no encontrada'));
        }

        return res.status(200).json(updatedNote);
    } catch (error) {
        return next(error);
    }
};

export const deleteNote = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { id } = req.params;
        await deleteNoteById(id);
        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
};
