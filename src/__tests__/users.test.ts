import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerMobileUser } from './setup';
import { ListModel } from '../db/tasks/lists';
import { TasksModel } from '../db/tasks/tasks';
import { NotesModel } from '../db/notes';
import { HabitModel } from '../db/habits/habits';
import { HabitRecordModel } from '../db/habits/habit_records';
import { SessionModel } from '../db/sessions';

describe('Users API & Cascade Deletion', () => {
    it('no expone GET /users', async () => {
        const { accessToken } = await registerMobileUser('user1@example.com');
        const res = await request(app).get('/users').set('Authorization', `Bearer ${accessToken}`);
        expect(res.status).toBe(404);
    });

    it('permite actualizar username y fullName y bloquea acceso cruzado con 403', async () => {
        const user1 = await registerMobileUser('owner@example.com');
        const user2 = await registerMobileUser('other@example.com');

        const patchRes = await request(app)
            .patch(`/users/${user1.user._id}`)
            .set('Authorization', `Bearer ${user1.accessToken}`)
            .send({ username: 'nuevo_alias', fullName: 'Nombre Actualizado' });

        expect(patchRes.status).toBe(200);
        expect(patchRes.body.user.username).toBe('nuevo_alias');
        expect(patchRes.body.user.fullName).toBe('Nombre Actualizado');

        const forbiddenRes = await request(app)
            .patch(`/users/${user1.user._id}`)
            .set('Authorization', `Bearer ${user2.accessToken}`)
            .send({ username: 'hacked' });

        expect(forbiddenRes.status).toBe(403);
        expect(forbiddenRes.body.error.code).toBe('FORBIDDEN');
    });

    it('elimina cuenta y recursos asociados en cascada en DELETE /users/:id', async () => {
        const user1 = await registerMobileUser('delete-me@example.com');
        const authHeader = `Bearer ${user1.accessToken}`;

        const listRes = await request(app).post('/lists').set('Authorization', authHeader).send({ name: 'Trabajo' });
        await request(app).post('/tasks').set('Authorization', authHeader).send({ title: 'Tarea 1', list: listRes.body._id });
        await request(app).post('/notes').set('Authorization', authHeader).send({ title: 'Nota 1', content: 'Texto' });
        const habitRes = await request(app)
            .post('/habits')
            .set('Authorization', authHeader)
            .send({
                name: 'Leer',
                icon: 'book',
                goal: { type: 'daily', target: 1 },
                frequency: { type: 'daily' },
            });
        await request(app)
            .post(`/habit/${habitRes.body._id}/habit-records`)
            .set('Authorization', authHeader)
            .send({ date: '2026-12-06', progress: { completed: true } });

        const deleteRes = await request(app).delete(`/users/${user1.user._id}`).set('Authorization', authHeader);
        expect(deleteRes.status).toBe(204);

        expect(await ListModel.countDocuments({ creator: user1.user._id })).toBe(0);
        expect(await TasksModel.countDocuments({ creator: user1.user._id })).toBe(0);
        expect(await NotesModel.countDocuments({ creator: user1.user._id })).toBe(0);
        expect(await HabitModel.countDocuments({ creator: user1.user._id })).toBe(0);
        expect(await HabitRecordModel.countDocuments({ habit_id: habitRes.body._id })).toBe(0);
        expect(await SessionModel.countDocuments({ userId: user1.user._id })).toBe(0);
    });
});
