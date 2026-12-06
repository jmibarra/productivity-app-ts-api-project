import express from 'express';
import { getCurrentUser, login, logout, refresh, register } from '../controllers/authentication';
import { isAuthenticated } from '../middlewares';
import { validate } from '../middlewares/validate';
import { loginBodySchema, refreshBodySchema, registerBodySchema } from '../schemas/auth.schema';

export default (router: express.Router) => {
    router.post('/auth/register', validate({ body: registerBodySchema }), register);
    router.post('/auth/login', validate({ body: loginBodySchema }), login);
    router.post('/auth/refresh', validate({ body: refreshBodySchema }), refresh);
    router.post('/auth/logout', validate({ body: refreshBodySchema }), logout);
    router.get('/auth/me', isAuthenticated, getCurrentUser);
};
