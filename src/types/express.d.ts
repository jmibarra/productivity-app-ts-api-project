import { HydratedDocument } from 'mongoose';
import { Habit } from '../db/habits/interface/Ihabit';

// Usuario autenticado expuesto en req.identity sin credenciales
export interface AuthenticatedUser {
    _id: string;
    username: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
}

declare module 'express-serve-static-core' {
    interface Request {
        identity?: AuthenticatedUser;
    }

    interface Locals {
        note?: HydratedDocument<Record<string, any>>;
        task?: HydratedDocument<Record<string, any>>;
        list?: HydratedDocument<Record<string, any>>;
        folder?: HydratedDocument<Record<string, any>>;
        habit?: HydratedDocument<Habit>;
    }
}
