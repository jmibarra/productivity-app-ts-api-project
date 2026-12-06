import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerMobileUser } from './setup';
import { HabitRecordModel } from '../db/habits/habit_records';

describe('Habits API', () => {
    it('soporta CRUD de hábitos, bloquea acceso ajeno y elimina registros asociados en cascada', async () => {
        const owner = await registerMobileUser('habits@example.com');
        const other = await registerMobileUser('other-habits@example.com');

        const createRes = await request(app)
            .post('/habits')
            .set('Authorization', `Bearer ${owner.accessToken}`)
            .send({
                name: 'Beber agua',
                description: '2 litros diarios',
                icon: 'water',
                goal: { type: 'quantity', target: 8 },
                frequency: { type: 'daily' },
            });
        expect(createRes.status).toBe(201);

        await request(app)
            .post(`/habit/${createRes.body._id}/habit-records`)
            .set('Authorization', `Bearer ${owner.accessToken}`)
            .send({ date: '2026-12-06', progress: { completed: true, amount: 8 } });

        const forbiddenRes = await request(app)
            .get(`/habits/${createRes.body._id}`)
            .set('Authorization', `Bearer ${other.accessToken}`);
        expect(forbiddenRes.status).toBe(403);

        const patchRes = await request(app)
            .patch(`/habits/${createRes.body._id}`)
            .set('Authorization', `Bearer ${owner.accessToken}`)
            .send({ name: 'Hidratación' });
        expect(patchRes.status).toBe(200);
        expect(patchRes.body.name).toBe('Hidratación');

        const deleteRes = await request(app)
            .delete(`/habits/${createRes.body._id}`)
            .set('Authorization', `Bearer ${owner.accessToken}`);
        expect(deleteRes.status).toBe(204);

        expect(await HabitRecordModel.countDocuments({ habit_id: createRes.body._id })).toBe(0);
    });
});
