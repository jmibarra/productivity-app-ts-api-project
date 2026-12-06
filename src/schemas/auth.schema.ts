import { z } from 'zod';

export const registerBodySchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
    username: z.string().trim().min(1).optional(),
    fullName: z.string().trim().min(1).optional(),
    avatarUrl: z.string().url().optional(),
});

export const loginBodySchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
});

export const refreshBodySchema = z.object({
    refreshToken: z.string().min(1).optional(),
});
