import { z } from 'zod';

export const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const idParamSchema = z.object({
    id: z.string().regex(objectIdRegex, 'Identificador inválido'),
});

export const updateUserBodySchema = z
    .object({
        username: z.string().trim().min(1).optional(),
        fullName: z.string().trim().min(1).optional(),
    })
    .refine((data) => data.username !== undefined || data.fullName !== undefined, {
        message: 'Debe enviar al menos username o fullName para actualizar',
    });
