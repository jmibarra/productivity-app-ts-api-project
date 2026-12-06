import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerMobileUser } from './setup';

describe('Authentication & Dual Transport', () => {
    it('registra en Web usando cookies HttpOnly sin exponer tokens en JSON', async () => {
        const res = await request(app).post('/auth/register').send({
            email: 'web@example.com',
            password: 'Password123!',
            fullName: 'Web User',
        });

        expect(res.status).toBe(201);
        expect(res.body.user.email).toBe('web@example.com');
        expect(res.body.accessToken).toBeUndefined();
        expect(res.body.refreshToken).toBeUndefined();
        expect(res.body.user.authentication).toBeUndefined();

        const rawCookies = res.headers['set-cookie'];
        const setCookies = Array.isArray(rawCookies) ? rawCookies : rawCookies ? [rawCookies] : [];
        expect(setCookies.some((c) => c.startsWith('PROD-APP-ACCESS=') && c.includes('HttpOnly'))).toBe(true);
        expect(setCookies.some((c) => c.startsWith('PROD-APP-REFRESH=') && c.includes('HttpOnly'))).toBe(true);

        const meRes = await request(app).get('/auth/me').set('Cookie', setCookies);
        expect(meRes.status).toBe(200);
        expect(meRes.body.user.email).toBe('web@example.com');
    });

    it('soporta sesiones simultáneas Web + Mobile y rotación independiente de refresh', async () => {
        const mobileAuth = await registerMobileUser('dual@example.com', 'Password123!');

        // Login paralelo en Web con cookies
        const webLogin = await request(app).post('/auth/login').send({
            email: 'dual@example.com',
            password: 'Password123!',
        });
        expect(webLogin.status).toBe(200);
        const rawWebCookies = webLogin.headers['set-cookie'];
        const webCookies = Array.isArray(rawWebCookies) ? rawWebCookies : rawWebCookies ? [rawWebCookies] : [];

        // Refresh en Mobile debe rotar su token sin invalidar la sesión Web
        const mobileRefresh = await request(app)
            .post('/auth/refresh')
            .set('X-Client-Type', 'mobile')
            .send({ refreshToken: mobileAuth.refreshToken });

        expect(mobileRefresh.status).toBe(200);
        expect(mobileRefresh.body.accessToken).toBeDefined();
        expect(mobileRefresh.body.refreshToken).toBeDefined();
        expect(mobileRefresh.body.refreshToken).not.toBe(mobileAuth.refreshToken);

        // El refresh token anterior de Mobile ya no es válido
        const reusedMobileRefresh = await request(app)
            .post('/auth/refresh')
            .set('X-Client-Type', 'mobile')
            .send({ refreshToken: mobileAuth.refreshToken });
        expect(reusedMobileRefresh.status).toBe(401);

        // La sesión Web sigue activa y puede refrescar por separado
        const webRefresh = await request(app).post('/auth/refresh').set('Cookie', webCookies);
        expect(webRefresh.status).toBe(200);

        // Logout en Mobile solo revoca la sesión Mobile
        const mobileLogout = await request(app)
            .post('/auth/logout')
            .set('X-Client-Type', 'mobile')
            .send({ refreshToken: mobileRefresh.body.refreshToken });
        expect(mobileLogout.status).toBe(204);

        const webMe = await request(app).get('/auth/me').set('Cookie', webRefresh.headers['set-cookie']);
        expect(webMe.status).toBe(200);
    });

    it('devuelve 409 ante email duplicado y 401 ante credenciales inválidas', async () => {
        await registerMobileUser('dup@example.com', 'Password123!');

        const dupRes = await request(app).post('/auth/register').set('X-Client-Type', 'mobile').send({
            email: 'dup@example.com',
            password: 'Password123!',
        });
        expect(dupRes.status).toBe(409);
        expect(dupRes.body.error.code).toBe('CONFLICT');

        const badLogin = await request(app).post('/auth/login').send({
            email: 'dup@example.com',
            password: 'WrongPassword',
        });
        expect(badLogin.status).toBe(401);
        expect(badLogin.body.error.code).toBe('UNAUTHORIZED');
    });
});
