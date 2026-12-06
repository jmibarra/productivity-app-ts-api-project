import express from 'express';
import { createNewHabitRecord, getHabitRecordDateRange, updateHabitRecord } from '../controllers/habitRecords';
import { isAuthenticated } from '../middlewares';
import { isHabitOwner } from '../middlewares/habits';
import { validate } from '../middlewares/validate';
import { idParamSchema } from '../schemas/users.schema';
import {
    createHabitRecordBodySchema,
    habitRecordRangeParamsSchema,
    habitRecordUpdateParamsSchema,
    updateHabitRecordBodySchema,
} from '../schemas/habits.schema';

export default (router: express.Router) => {
    router.post(
        '/habit/:id/habit-records',
        isAuthenticated,
        validate({ params: idParamSchema, body: createHabitRecordBodySchema }),
        isHabitOwner,
        createNewHabitRecord
    );
    router.get(
        '/habit/:id/habit-records/range/:startDate/:endDate',
        isAuthenticated,
        validate({ params: habitRecordRangeParamsSchema }),
        isHabitOwner,
        getHabitRecordDateRange
    );
    router.patch(
        '/habit/:id/habit-records/:habitRecordId',
        isAuthenticated,
        validate({ params: habitRecordUpdateParamsSchema, body: updateHabitRecordBodySchema }),
        isHabitOwner,
        updateHabitRecord
    );
};
