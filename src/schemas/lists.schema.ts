import { z } from 'zod';
import { idParamSchema, objectIdRegex } from './users.schema';

export const listIdParamSchema = idParamSchema;
export const folderIdParamSchema = idParamSchema;

export const createListBodySchema = z.object({
    name: z.string().trim().min(1).max(120),
    icon: z.string().trim().optional(),
    color: z.string().trim().optional(),
    folder: z.string().regex(objectIdRegex).optional().nullable(),
});

export const updateListBodySchema = z
    .object({
        name: z.string().trim().min(1).max(120).optional(),
        icon: z.string().trim().optional(),
        color: z.string().trim().optional(),
        order: z.number().int().min(0).optional(),
        folder: z.string().regex(objectIdRegex).optional().nullable(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debe enviar al menos un campo para actualizar',
    });

export const reorderListsBodySchema = z.object({
    items: z
        .array(
            z.object({
                id: z.string().regex(objectIdRegex),
                order: z.number().int().min(0),
                folder: z.string().regex(objectIdRegex).nullable(),
            })
        )
        .min(1),
});

export const createFolderBodySchema = z.object({
    name: z.string().trim().min(1).max(120),
    color: z.string().trim().optional(),
});

export const updateFolderBodySchema = z
    .object({
        name: z.string().trim().min(1).max(120).optional(),
        color: z.string().trim().optional(),
        order: z.number().int().min(0).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debe enviar al menos un campo para actualizar',
    });
