import { z } from 'zod';
import { objectIdRegex } from './users.schema';

export const dateStringRegex = /^\d{4}-\d{2}-\d{2}$/;

export const habitsQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

const goalSchema = z.object({
    type: z.enum(['daily', 'quantity']),
    target: z.number().positive(),
});

const frequencySchema = z.object({
    type: z.enum(['daily', 'weekly', 'interval']),
    details: z
        .object({
            days_of_week: z.array(z.string()).optional(),
            weekly_target: z.number().int().positive().optional(),
            interval_days: z.number().int().positive().optional(),
        })
        .optional(),
});

export const createHabitBodySchema = z.object({
    name: z.string().trim().min(1).max(120),
    description: z.string().max(1000).optional(),
    icon: z.string().trim().min(1),
    goal: goalSchema,
    frequency: frequencySchema,
});

export const updateHabitBodySchema = z
    .object({
        name: z.string().trim().min(1).max(120).optional(),
        description: z.string().max(1000).optional().nullable(),
        icon: z.string().trim().min(1).optional(),
        goal: goalSchema.optional(),
        frequency: frequencySchema.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debe enviar al menos un campo para actualizar',
    });

export const habitRecordRangeParamsSchema = z.object({
    id: z.string().regex(objectIdRegex, 'Identificador de hábito inválido'),
    startDate: z.string().regex(dateStringRegex, 'startDate debe tener formato YYYY-MM-DD'),
    endDate: z.string().regex(dateStringRegex, 'endDate debe tener formato YYYY-MM-DD'),
});

export const habitRecordUpdateParamsSchema = z.object({
    id: z.string().regex(objectIdRegex, 'Identificador de hábito inválido'),
    habitRecordId: z.string().regex(objectIdRegex, 'Identificador de registro inválido'),
});

export const createHabitRecordBodySchema = z.object({
    date: z.string().regex(dateStringRegex, 'date debe tener formato YYYY-MM-DD'),
    progress: z.object({
        completed: z.boolean(),
        amount: z.number().min(0).nullable().optional(),
    }),
    notes: z.string().max(1000).optional(),
});

export const updateHabitRecordBodySchema = z
    .object({
        date: z.string().regex(dateStringRegex, 'date debe tener formato YYYY-MM-DD').optional(),
        progress: z
            .object({
                completed: z.boolean(),
                amount: z.number().min(0).nullable().optional(),
            })
            .optional(),
        notes: z.string().max(1000).optional().nullable(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debe enviar al menos un campo para actualizar',
    });
