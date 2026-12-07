import express from 'express';
import { createNewList, deleteList, getAllLists, reorderLists, updateList } from '../controllers/tasks/lists';
import { createNewFolder, deleteFolder, getAllFolders, updateFolder } from '../controllers/tasks/folders';
import { isAuthenticated } from '../middlewares';
import { isFolderOwner, isListOwner } from '../middlewares/tasks';
import { validate } from '../middlewares/validate';
import {
    createFolderBodySchema,
    createListBodySchema,
    folderIdParamSchema,
    listIdParamSchema,
    reorderListsBodySchema,
    updateFolderBodySchema,
    updateListBodySchema,
} from '../schemas/lists.schema';

export default (router: express.Router) => {
    router.post('/lists', isAuthenticated, validate({ body: createListBodySchema }), createNewList);
    router.get('/lists', isAuthenticated, getAllLists);
    router.put('/lists/reorder', isAuthenticated, validate({ body: reorderListsBodySchema }), reorderLists);
    router.patch(
        '/lists/:id',
        isAuthenticated,
        validate({ params: listIdParamSchema, body: updateListBodySchema }),
        isListOwner,
        updateList
    );
    router.delete('/lists/:id', isAuthenticated, validate({ params: listIdParamSchema }), isListOwner, deleteList);

    router.get('/list-folders', isAuthenticated, getAllFolders);
    router.post('/list-folders', isAuthenticated, validate({ body: createFolderBodySchema }), createNewFolder);
    router.patch(
        '/list-folders/:id',
        isAuthenticated,
        validate({ params: folderIdParamSchema, body: updateFolderBodySchema }),
        isFolderOwner,
        updateFolder
    );
    router.delete(
        '/list-folders/:id',
        isAuthenticated,
        validate({ params: folderIdParamSchema }),
        isFolderOwner,
        deleteFolder
    );
};
