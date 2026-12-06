import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

const BCRYPT_SALT_ROUNDS = 10;
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

export interface AccessTokenPayload {
    sub: string;
    email: string;
}

export interface RefreshTokenPayload {
    sub: string;
    sid: string;
}

/**
 * Genera el hash seguro de una contraseña utilizando bcryptjs.
 */
export const hashPassword = (password: string): Promise<string> => {
    return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
};

/**
 * Compara una contraseña en texto plano contra su hash almacenado.
 */
export const comparePassword = (password: string, passwordHash: string): Promise<boolean> => {
    return bcrypt.compare(password, passwordHash);
};

/**
 * Genera el hash SHA-256 de un refresh token antes de persistirlo en MongoDB.
 */
export const hashToken = (token: string): string => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Firma un JWT de acceso con duración de 15 minutos.
 */
export const signAccessToken = (payload: AccessTokenPayload): string => {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
        expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    });
};

/**
 * Verifica y decodifica un JWT de acceso.
 */
export const verifyAccessToken = (token: string): AccessTokenPayload => {
    return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
};

/**
 * Firma un JWT de refresco vinculado a una sesión persistida (7 días).
 */
export const signRefreshToken = (payload: RefreshTokenPayload): string => {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
        expiresIn: REFRESH_TOKEN_TTL_SECONDS,
    });
};

/**
 * Verifica y decodifica un JWT de refresco.
 */
export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
};
