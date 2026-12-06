import express from 'express';
import { createNewList, deleteList, getAllLists, updateList } from '../controllers/tasks/lists';
import { isAuthenticated } from '../middlewares';
import { isListOwner } from '../middlewares/tasks';
import { validate } from '../middlewares/validate';
import { createListBodySchema, listIdParamSchema, updateListBodySchema } from '../schemas/lists.schema';

export default (router: express.Router) => {
    router.post('/lists', isAuthenticated, validate({ body: createListBodySchema }), createNewList);
    router.get('/lists', isAuthenticated, getAllLists);
    router.patch(
        '/lists/:id',
        isAuthenticated,
        validate({ params: listIdParamSchema, body: updateListBodySchema }),
        isListOwner,
        updateList
    );
    router.delete('/lists/:id', isAuthenticated, validate({ params: listIdParamSchema }), isListOwner, deleteList);
};
