import express from 'express';
import authentication from './authentication';
import users from './users';
import notes from './notes';
import tasks from './tasks';
import habits from './habits';
import lists from './lists';
import habitRecords from './habitRecords';

export default (): express.Router => {
    const router = express.Router();

    authentication(router);
    users(router);
    notes(router);
    tasks(router);
    habits(router);
    lists(router);
    habitRecords(router);

    return router;
};
