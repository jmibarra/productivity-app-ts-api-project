import 'dotenv/config';
import { z } from 'zod';

const isTestEnv = process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);

// Esquema de validación para las variables de entorno requeridas al iniciar la API
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    MONGO_URL: isTestEnv
        ? z.string().min(1).default('mongodb://127.0.0.1:27017')
        : z.string().min(1, 'MONGO_URL es obligatorio'),
    MONGO_DB_NAME: z.string().min(1).default('productivity-app'),
    JWT_ACCESS_SECRET: isTestEnv
        ? z.string().min(16).default('test_access_secret_minimum_32_characters_long')
        : z.string().min(16, 'JWT_ACCESS_SECRET debe tener al menos 16 caracteres'),
    JWT_REFRESH_SECRET: isTestEnv
        ? z.string().min(16).default('test_refresh_secret_minimum_32_characters_long')
        : z.string().min(16, 'JWT_REFRESH_SECRET debe tener al menos 16 caracteres'),
    ALLOWED_ORIGINS: z.string().default('http://localhost:5173,http://localhost:3000'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error('Error en variables de entorno:', parsedEnv.error.flatten().fieldErrors);
    process.exit(1);
}

export const env = parsedEnv.data;

/**
 * Devuelve la lista blanca de orígenes permitidos para CORS.
 */
export const getAllowedOrigins = (): string[] =>
    env.ALLOWED_ORIGINS.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
