import { z } from 'zod';
import { idParamSchema } from './users.schema';

export const listIdParamSchema = idParamSchema;

export const createListBodySchema = z.object({
    name: z.string().trim().min(1).max(120),
    icon: z.string().trim().optional(),
    color: z.string().trim().optional(),
});

export const updateListBodySchema = z
    .object({
        name: z.string().trim().min(1).max(120).optional(),
        icon: z.string().trim().optional(),
        color: z.string().trim().optional(),
        order: z.number().int().min(0).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debe enviar al menos un campo para actualizar',
    });
