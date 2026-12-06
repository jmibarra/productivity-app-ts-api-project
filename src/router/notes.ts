import express from 'express';
import { createNewNote, deleteNote, getAllNotes, updateNote } from '../controllers/notes';
import { isAuthenticated, isNoteOwner } from '../middlewares';
import { validate } from '../middlewares/validate';
import { idParamSchema } from '../schemas/users.schema';
import { createNoteBodySchema, notesQuerySchema, updateNoteBodySchema } from '../schemas/notes.schema';

export default (router: express.Router) => {
    router.post('/notes', isAuthenticated, validate({ body: createNoteBodySchema }), createNewNote);
    router.get('/notes', isAuthenticated, validate({ query: notesQuerySchema }), getAllNotes);
    router.patch(
        '/notes/:id',
        isAuthenticated,
        validate({ params: idParamSchema, body: updateNoteBodySchema }),
        isNoteOwner,
        updateNote
    );
    router.delete('/notes/:id', isAuthenticated, validate({ params: idParamSchema }), isNoteOwner, deleteNote);
};
