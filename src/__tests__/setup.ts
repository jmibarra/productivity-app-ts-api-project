import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, afterEach, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';

let mongoServer: MongoMemoryServer;

export const app = createApp();

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri, { dbName: 'productivity-app-test' });
});

afterEach(async () => {
    const collections = mongoose.connection.collections;
    await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
        await mongoServer.stop();
    }
});

/**
 * Helper de pruebas para registrar e iniciar sesión devolviendo tokens Mobile y cookies Web.
 */
export const registerMobileUser = async (
    email = 'user@example.com',
    password = 'Password123!'
) => {
    const res = await request(app)
        .post('/auth/register')
        .set('X-Client-Type', 'mobile')
        .send({ email, password, username: email.split('@')[0], fullName: 'Test User' });

    return res.body as {
        user: { _id: string; email: string; username: string; fullName: string };
        accessToken: string;
        refreshToken: string;
    };
};
