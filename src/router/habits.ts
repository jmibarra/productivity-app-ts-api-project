import express from 'express';
import { createNewHabit, deleteHabit, getAllHabits, getHabit, updateHabits } from '../controllers/habits';
import { isAuthenticated } from '../middlewares';
import { isHabitOwner } from '../middlewares/habits';
import { validate } from '../middlewares/validate';
import { idParamSchema } from '../schemas/users.schema';
import { createHabitBodySchema, habitsQuerySchema, updateHabitBodySchema } from '../schemas/habits.schema';

export default (router: express.Router) => {
    router.post('/habits', isAuthenticated, validate({ body: createHabitBodySchema }), createNewHabit);
    router.get('/habits', isAuthenticated, validate({ query: habitsQuerySchema }), getAllHabits);
    router.get('/habits/:id', isAuthenticated, validate({ params: idParamSchema }), isHabitOwner, getHabit);
    router.patch(
        '/habits/:id',
        isAuthenticated,
        validate({ params: idParamSchema, body: updateHabitBodySchema }),
        isHabitOwner,
        updateHabits
    );
    router.delete('/habits/:id', isAuthenticated, validate({ params: idParamSchema }), isHabitOwner, deleteHabit);
};
