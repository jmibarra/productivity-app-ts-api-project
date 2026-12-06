import { z } from 'zod';
import { objectIdRegex } from './users.schema';

export const taskListParamSchema = z.object({
    listId: z.string().regex(objectIdRegex, 'Identificador de lista inválido'),
});

export const tasksQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sortBy: z.enum(['createdAt', 'updatedAt', 'dueDate', 'priority', 'title', 'completed']).default('createdAt'),
    sortDirection: z.enum(['asc', 'desc']).default('desc'),
});

export const createTaskBodySchema = z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().max(5000).optional(),
    completed: z.boolean().default(false),
    color: z.string().trim().optional(),
    dueDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional().nullable(),
    priority: z.union([z.number(), z.string()]).optional(),
    list: z.string().regex(objectIdRegex).optional().nullable(),
    labels: z.array(z.string().trim()).optional(),
});

export const updateTaskBodySchema = z
    .object({
        title: z.string().trim().min(1).max(200).optional(),
        description: z.string().max(5000).optional().nullable(),
        completed: z.boolean().optional(),
        color: z.string().trim().optional().nullable(),
        dueDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional().nullable(),
        priority: z.union([z.number(), z.string()]).optional().nullable(),
        list: z.string().regex(objectIdRegex).optional().nullable(),
        labels: z.array(z.string().trim()).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debe enviar al menos un campo para actualizar',
    });
