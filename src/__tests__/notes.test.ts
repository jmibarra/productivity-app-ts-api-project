import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerMobileUser } from './setup';

describe('Notes API', () => {
    it('soporta CRUD completo con contenido Markdown y valida paleta y propiedad', async () => {
        const owner = await registerMobileUser('notes@example.com');
        const other = await registerMobileUser('other-notes@example.com');

        const createRes = await request(app)
            .post('/notes')
            .set('Authorization', `Bearer ${owner.accessToken}`)
            .send({
                title: 'Ideas',
                content: '# Título\n\n- Punto 1',
                color: '#DBEAFE',
                favorite: true,
                date: '2026-12-20',
            });
        expect(createRes.status).toBe(201);
        expect(createRes.body.content).toContain('# Título');
        expect(createRes.body.date).toContain('2026-12-20');

        const listRes = await request(app).get('/notes').set('Authorization', `Bearer ${owner.accessToken}`);
        expect(listRes.status).toBe(200);
        expect(listRes.body.count).toBe(1);

        const badColorRes = await request(app)
            .post('/notes')
            .set('Authorization', `Bearer ${owner.accessToken}`)
            .send({ title: 'Color inválido', content: 'Hola', color: '#123456' });
        expect(badColorRes.status).toBe(400);

        const forbiddenRes = await request(app)
            .patch(`/notes/${createRes.body._id}`)
            .set('Authorization', `Bearer ${other.accessToken}`)
            .send({ title: 'Robada' });
        expect(forbiddenRes.status).toBe(403);

        const updateRes = await request(app)
            .patch(`/notes/${createRes.body._id}`)
            .set('Authorization', `Bearer ${owner.accessToken}`)
            .send({ title: 'Ideas actualizadas', favorite: false, date: null });
        expect(updateRes.status).toBe(200);
        expect(updateRes.body.title).toBe('Ideas actualizadas');
        expect(updateRes.body.date).toBeNull();

        const deleteRes = await request(app)
            .delete(`/notes/${createRes.body._id}`)
            .set('Authorization', `Bearer ${owner.accessToken}`);
        expect(deleteRes.status).toBe(204);
    });
});
