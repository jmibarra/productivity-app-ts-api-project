import { z } from 'zod';

export const NOTE_PALETTE_COLORS = ['#FEF9C3', '#DCFCE7', '#DBEAFE', '#FCE7F3', '#EDE9FE', '#FFEDD5'] as const;

export const notesQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const createNoteBodySchema = z.object({
    title: z.string().trim().min(1).max(200),
    content: z.string().max(20000).default(''),
    favorite: z.boolean().default(false),
    color: z.enum(NOTE_PALETTE_COLORS).default('#FEF9C3'),
    labels: z.array(z.string().trim()).optional(),
});

export const updateNoteBodySchema = z
    .object({
        title: z.string().trim().min(1).max(200).optional(),
        content: z.string().max(20000).optional(),
        favorite: z.boolean().optional(),
        color: z.enum(NOTE_PALETTE_COLORS).optional(),
        labels: z.array(z.string().trim()).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debe enviar al menos un campo para actualizar',
    });
