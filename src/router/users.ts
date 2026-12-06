import express from 'express';
import { deleteUser, updateUser } from '../controllers/users';
import { isAuthenticated, isOwner } from '../middlewares';
import { validate } from '../middlewares/validate';
import { idParamSchema, updateUserBodySchema } from '../schemas/users.schema';

export default (router: express.Router) => {
    router.patch(
        '/users/:id',
        isAuthenticated,
        validate({ params: idParamSchema, body: updateUserBodySchema }),
        isOwner,
        updateUser
    );
    router.delete('/users/:id', isAuthenticated, validate({ params: idParamSchema }), isOwner, deleteUser);
};
