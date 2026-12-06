import express from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { AppError } from '../helpers/errors';
import {
    ACCESS_TOKEN_TTL_SECONDS,
    REFRESH_TOKEN_TTL_SECONDS,
    comparePassword,
    hashPassword,
    hashToken,
    signAccessToken,
    signRefreshToken,
    verifyRefreshToken,
} from '../helpers';
import { createUser, getUserByEmail, getUserById, serializeUser } from '../db/users';
import {
    ClientType,
    createSession,
    deleteSessionById,
    deleteSessionByTokenHash,
    getSessionByTokenHash,
} from '../db/sessions';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from '../middlewares';

const getClientType = (req: express.Request): ClientType => {
    return req.header('x-client-type')?.toLowerCase() === 'mobile' ? 'mobile' : 'web';
};

const getCookieOptions = (path: string, maxAgeMs: number) => {
    const isProduction = env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
        path,
        maxAge: maxAgeMs,
    };
};

export const setAuthCookies = (res: express.Response, accessToken: string, refreshToken: string) => {
    res.cookie(ACCESS_COOKIE_NAME, accessToken, getCookieOptions('/', ACCESS_TOKEN_TTL_SECONDS * 1000));
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions('/auth', REFRESH_TOKEN_TTL_SECONDS * 1000));
};

export const clearAuthCookies = (res: express.Response) => {
    const isProduction = env.NODE_ENV === 'production';
    const baseOptions = {
        httpOnly: true,
        secure: isProduction,
        sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
    };
    res.clearCookie(ACCESS_COOKIE_NAME, { ...baseOptions, path: '/' });
    res.clearCookie(REFRESH_COOKIE_NAME, { ...baseOptions, path: '/auth' });
};

/**
 * Emite un par access/refresh token asociado a una nueva sesión persistida en MongoDB.
 */
const issueSessionTokens = async (
    userId: string,
    email: string,
    clientType: ClientType
): Promise<{ accessToken: string; refreshToken: string }> => {
    const sessionId = new mongoose.Types.ObjectId();
    const accessToken = signAccessToken({ sub: userId, email });
    const refreshToken = signRefreshToken({ sub: userId, sid: sessionId.toString() });

    await createSession({
        _id: sessionId,
        userId,
        tokenHash: hashToken(refreshToken),
        clientType,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000),
    });

    return { accessToken, refreshToken };
};

export const register = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { email, password, username, fullName, avatarUrl } = req.body;
        const existingUser = await getUserByEmail(email);

        if (existingUser) {
            return next(new AppError(409, 'CONFLICT', 'El correo electrónico ya está registrado'));
        }

        const passwordHash = await hashPassword(password);
        const user = await createUser({
            email,
            username: username || email,
            fullName: fullName || email.split('@')[0],
            avatarUrl:
                avatarUrl ||
                'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y',
            authentication: {
                password: passwordHash,
            },
        });

        const clientType = getClientType(req);
        const serializedUser = serializeUser(user);
        const { accessToken, refreshToken } = await issueSessionTokens(serializedUser._id, serializedUser.email, clientType);

        if (clientType === 'mobile') {
            return res.status(201).json({ user: serializedUser, accessToken, refreshToken });
        }

        setAuthCookies(res, accessToken, refreshToken);
        return res.status(201).json({ user: serializedUser });
    } catch (error) {
        return next(error);
    }
};

export const login = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const { email, password } = req.body;
        const user = await getUserByEmail(email).select('+authentication.password');

        if (!user) {
            return next(new AppError(401, 'UNAUTHORIZED', 'Credenciales inválidas'));
        }

        const isValidPassword = await comparePassword(password, user.authentication.password);
        if (!isValidPassword) {
            return next(new AppError(401, 'UNAUTHORIZED', 'Credenciales inválidas'));
        }

        const clientType = getClientType(req);
        const serializedUser = serializeUser(user);
        const { accessToken, refreshToken } = await issueSessionTokens(serializedUser._id, serializedUser.email, clientType);

        if (clientType === 'mobile') {
            return res.status(200).json({ user: serializedUser, accessToken, refreshToken });
        }

        setAuthCookies(res, accessToken, refreshToken);
        return res.status(200).json({ user: serializedUser });
    } catch (error) {
        return next(error);
    }
};

export const refresh = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const clientType = getClientType(req);
        const incomingRefreshToken =
            clientType === 'mobile' ? req.body?.refreshToken : req.cookies?.[REFRESH_COOKIE_NAME];

        if (!incomingRefreshToken) {
            return next(new AppError(401, 'UNAUTHORIZED', 'Refresh token ausente'));
        }

        const payload = verifyRefreshToken(incomingRefreshToken);
        const tokenHash = hashToken(incomingRefreshToken);
        const existingSession = await getSessionByTokenHash(tokenHash);

        if (!existingSession || existingSession._id.toString() !== payload.sid) {
            return next(new AppError(401, 'UNAUTHORIZED', 'Sesión revocada o inválida'));
        }

        const user = await getUserById(payload.sub);
        if (!user) {
            await deleteSessionById(existingSession._id.toString());
            return next(new AppError(401, 'UNAUTHORIZED', 'Usuario de sesión inexistente'));
        }

        // Rotación de sesión: elimina la sesión anterior antes de emitir la nueva
        await deleteSessionById(existingSession._id.toString());

        const serializedUser = serializeUser(user);
        const { accessToken, refreshToken } = await issueSessionTokens(
            serializedUser._id,
            serializedUser.email,
            existingSession.clientType
        );

        if (clientType === 'mobile') {
            return res.status(200).json({ user: serializedUser, accessToken, refreshToken });
        }

        setAuthCookies(res, accessToken, refreshToken);
        return res.status(200).json({ user: serializedUser });
    } catch (error) {
        return next(error);
    }
};

export const logout = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
        const clientType = getClientType(req);
        const incomingRefreshToken =
            clientType === 'mobile' ? req.body?.refreshToken : req.cookies?.[REFRESH_COOKIE_NAME];

        if (incomingRefreshToken) {
            await deleteSessionByTokenHash(hashToken(incomingRefreshToken));
        }

        if (clientType === 'web') {
            clearAuthCookies(res);
        }

        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
};

export const getCurrentUser = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!req.identity) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Sesión no autenticada'));
    }

    return res.status(200).json({ user: req.identity });
};
