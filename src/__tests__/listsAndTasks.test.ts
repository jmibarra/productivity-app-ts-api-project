import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerMobileUser } from './setup';

describe('Lists & Tasks API', () => {
    it('soporta CRUD de listas, PATCH /lists/:id y desvincula tareas al eliminar lista', async () => {
        const { accessToken } = await registerMobileUser('tasks@example.com');
        const authHeader = `Bearer ${accessToken}`;

        const createListRes = await request(app)
            .post('/lists')
            .set('Authorization', authHeader)
            .send({ name: 'Personal', color: '#2563EB' });
        expect(createListRes.status).toBe(201);

        const patchListRes = await request(app)
            .patch(`/lists/${createListRes.body._id}`)
            .set('Authorization', authHeader)
            .send({ name: 'Personal Editada' });
        expect(patchListRes.status).toBe(200);
        expect(patchListRes.body.name).toBe('Personal Editada');

        const createTaskRes = await request(app)
            .post('/tasks')
            .set('Authorization', authHeader)
            .send({ title: 'Comprar café', list: createListRes.body._id });
        expect(createTaskRes.status).toBe(201);

        const listTasksRes = await request(app)
            .get(`/tasks/list/${createListRes.body._id}`)
            .set('Authorization', authHeader);
        expect(listTasksRes.status).toBe(200);
        expect(listTasksRes.body.count).toBe(1);

        const deleteListRes = await request(app)
            .delete(`/lists/${createListRes.body._id}`)
            .set('Authorization', authHeader);
        expect(deleteListRes.status).toBe(204);

        const getTaskRes = await request(app)
            .get(`/tasks/${createTaskRes.body._id}`)
            .set('Authorization', authHeader);
        expect(getTaskRes.status).toBe(200);
        expect(getTaskRes.body.list).toBeNull();
    });

    it('valida ownership, ObjectId, límite máximo y errores 400/403/404 en tareas', async () => {
        const owner = await registerMobileUser('owner-t@example.com');
        const other = await registerMobileUser('other-t@example.com');

        const taskRes = await request(app)
            .post('/tasks')
            .set('Authorization', `Bearer ${owner.accessToken}`)
            .send({ title: 'Revisar PR' });
        expect(taskRes.status).toBe(201);

        const updateRes = await request(app)
            .patch(`/tasks/${taskRes.body._id}`)
            .set('Authorization', `Bearer ${owner.accessToken}`)
            .send({ completed: true });
        expect(updateRes.status).toBe(200);
        expect(updateRes.body.completed).toBe(true);

        const forbiddenRes = await request(app)
            .patch(`/tasks/${taskRes.body._id}`)
            .set('Authorization', `Bearer ${other.accessToken}`)
            .send({ completed: false });
        expect(forbiddenRes.status).toBe(403);

        const badIdRes = await request(app)
            .get('/tasks/not-an-object-id')
            .set('Authorization', `Bearer ${owner.accessToken}`);
        expect(badIdRes.status).toBe(400);

        const badLimitRes = await request(app)
            .get('/tasks?limit=150')
            .set('Authorization', `Bearer ${owner.accessToken}`);
        expect(badLimitRes.status).toBe(400);

        const deleteRes = await request(app)
            .delete(`/tasks/${taskRes.body._id}`)
            .set('Authorization', `Bearer ${owner.accessToken}`);
        expect(deleteRes.status).toBe(204);

        const notFoundRes = await request(app)
            .get(`/tasks/${taskRes.body._id}`)
            .set('Authorization', `Bearer ${owner.accessToken}`);
        expect(notFoundRes.status).toBe(404);
    });

    it('soporta carpetas de listas, reordenamiento/movimiento masivo y desvincula listas al borrar carpeta', async () => {
        const { accessToken } = await registerMobileUser('folders@example.com');
        const authHeader = `Bearer ${accessToken}`;

        const folder1Res = await request(app)
            .post('/list-folders')
            .set('Authorization', authHeader)
            .send({ name: 'Trabajo', color: '#2563EB' });
        expect(folder1Res.status).toBe(201);

        const folder2Res = await request(app)
            .post('/list-folders')
            .set('Authorization', authHeader)
            .send({ name: 'Personal', color: '#16A34A' });
        expect(folder2Res.status).toBe(201);

        const listARes = await request(app)
            .post('/lists')
            .set('Authorization', authHeader)
            .send({ name: 'Backend', folder: folder1Res.body._id });
        expect(listARes.status).toBe(201);
        expect(listARes.body.folder).toBe(folder1Res.body._id);

        const listBRes = await request(app)
            .post('/lists')
            .set('Authorization', authHeader)
            .send({ name: 'Compras' });
        expect(listBRes.status).toBe(201);
        expect(listBRes.body.folder).toBeNull();

        const reorderRes = await request(app)
            .put('/lists/reorder')
            .set('Authorization', authHeader)
            .send({
                items: [
                    { id: listBRes.body._id, order: 0, folder: folder2Res.body._id },
                    { id: listARes.body._id, order: 1, folder: folder2Res.body._id },
                ],
            });
        expect(reorderRes.status).toBe(200);
        expect(reorderRes.body[0]._id).toBe(listBRes.body._id);
        expect(reorderRes.body[0].folder).toBe(folder2Res.body._id);
        expect(reorderRes.body[1]._id).toBe(listARes.body._id);
        expect(reorderRes.body[1].folder).toBe(folder2Res.body._id);

        const deleteFolderRes = await request(app)
            .delete(`/list-folders/${folder2Res.body._id}`)
            .set('Authorization', authHeader);
        expect(deleteFolderRes.status).toBe(204);

        const listsAfterDelete = await request(app).get('/lists').set('Authorization', authHeader);
        expect(listsAfterDelete.status).toBe(200);
        expect(listsAfterDelete.body.every((item: { folder: string | null }) => item.folder === null)).toBe(true);
    });
});
