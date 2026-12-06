import express from 'express';
import {
    createNewTask,
    deleteTask,
    getAllListTasks,
    getAllTasks,
    getTask,
    updateTask,
} from '../controllers/tasks/tasks';
import { isAuthenticated } from '../middlewares';
import { isTaskOwner } from '../middlewares/tasks';
import { validate } from '../middlewares/validate';
import { idParamSchema } from '../schemas/users.schema';
import {
    createTaskBodySchema,
    taskListParamSchema,
    tasksQuerySchema,
    updateTaskBodySchema,
} from '../schemas/tasks.schema';

export default (router: express.Router) => {
    router.post('/tasks', isAuthenticated, validate({ body: createTaskBodySchema }), createNewTask);
    router.get('/tasks', isAuthenticated, validate({ query: tasksQuerySchema }), getAllTasks);
    router.get(
        '/tasks/list/:listId',
        isAuthenticated,
        validate({ params: taskListParamSchema, query: tasksQuerySchema }),
        getAllListTasks
    );
    router.get('/tasks/:id', isAuthenticated, validate({ params: idParamSchema }), isTaskOwner, getTask);
    router.patch(
        '/tasks/:id',
        isAuthenticated,
        validate({ params: idParamSchema, body: updateTaskBodySchema }),
        isTaskOwner,
        updateTask
    );
    router.delete('/tasks/:id', isAuthenticated, validate({ params: idParamSchema }), isTaskOwner, deleteTask);
};
