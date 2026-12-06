import http from 'http';
import mongoose from 'mongoose';
import { env } from './config/env';
import { createApp } from './app';

const app = createApp();
const server = http.createServer(app);

const startServer = async () => {
    try {
        await mongoose.connect(env.MONGO_URL, {
            dbName: env.MONGO_DB_NAME,
        });
        console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);

        server.listen(env.PORT, () => {
            console.log(`Server running on port ${env.PORT}`);
        });
    } catch (error) {
        console.error('Failed to connect to MongoDB:', error);
        process.exit(1);
    }
};

mongoose.connection.on('error', (error: Error) => {
    console.error('MongoDB connection error:', error);
});

void startServer();
