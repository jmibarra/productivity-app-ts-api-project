import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerMobileUser } from './setup';

describe('HabitRecords API', () => {
    it('crea, consulta por rango, actualiza, impide duplicados diarios y previene IDOR', async () => {
        const { accessToken } = await registerMobileUser('records@example.com');
        const authHeader = `Bearer ${accessToken}`;

        const habit1 = await request(app)
            .post('/habits')
            .set('Authorization', authHeader)
            .send({
                name: 'Meditar',
                icon: 'moon',
                goal: { type: 'daily', target: 1 },
                frequency: { type: 'daily' },
            });

        const habit2 = await request(app)
            .post('/habits')
            .set('Authorization', authHeader)
            .send({
                name: 'Correr',
                icon: 'run',
                goal: { type: 'daily', target: 1 },
                frequency: { type: 'daily' },
            });

        const createRecord = await request(app)
            .post(`/habit/${habit1.body._id}/habit-records`)
            .set('Authorization', authHeader)
            .send({ date: '2026-12-05', progress: { completed: true } });
        expect(createRecord.status).toBe(201);

        // Duplicado en la misma fecha y hábito devuelve 409 CONFLICT
        const dupRecord = await request(app)
            .post(`/habit/${habit1.body._id}/habit-records`)
            .set('Authorization', authHeader)
            .send({ date: '2026-12-05', progress: { completed: false } });
        expect(dupRecord.status).toBe(409);

        const rangeRes = await request(app)
            .get(`/habit/${habit1.body._id}/habit-records/range/2026-12-01/2026-12-07`)
            .set('Authorization', authHeader);
        expect(rangeRes.status).toBe(200);
        expect(rangeRes.body).toHaveLength(1);

        const updateRes = await request(app)
            .patch(`/habit/${habit1.body._id}/habit-records/${createRecord.body._id}`)
            .set('Authorization', authHeader)
            .send({ progress: { completed: false }, notes: 'Ajuste' });
        expect(updateRes.status).toBe(200);
        expect(updateRes.body.progress.completed).toBe(false);

        // No debe permitir modificar el registro de habit1 desde la ruta de habit2 (IDOR)
        const idorRes = await request(app)
            .patch(`/habit/${habit2.body._id}/habit-records/${createRecord.body._id}`)
            .set('Authorization', authHeader)
            .send({ progress: { completed: true } });
        expect(idorRes.status).toBe(404);
    });
});
