import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import caseRoutes from './routes/caseRoutes';
import ingestRoutes from './routes/ingestRoutes';
import simulateRoutes from './routes/simulateRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import accessLogRoutes from './routes/accessLogRoutes';
import consumerRoutes from './routes/consumerRoutes';
import locationRoutes from './routes/locationRoutes';
import chatRoutes from './routes/chatRoutes';
import billingRoutes from './routes/billingRoutes';
import { setupSockets } from './sockets';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/ingest', ingestRoutes);
app.use('/api/telemetry', ingestRoutes); // Alias for requested demo endpoint
app.use('/api/simulate', simulateRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/access-logs', accessLogRoutes);
app.use('/api/consumers', consumerRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/billing', billingRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'AP TRANSCO PTIS Backend is healthy' });
});

export let io: Server;

io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || '*',
        methods: ["GET", "POST"]
    }
});

setupSockets(io);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled Error:', err);
    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error',
        code: err.code || 'INTERNAL_ERROR'
    });
});

import { seedData } from './scripts/seed';

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        console.log('Starting MongoDB Memory Server...');
        // We use in-memory DB if no MONGODB_URI is provided
        let uri = process.env.MONGODB_URI;

        if (!uri) {
            console.warn("WARNING: Using in-memory DB — data resets on restart. Recommend real MONGODB_URI in .env.");
            const mongod = await MongoMemoryServer.create();
            uri = mongod.getUri();
        }

        await mongoose.connect(uri);
        console.log(`Connected to MongoDB: ${uri.startsWith('mongodb+srv') ? 'Cloud' : 'Local/In-Memory'}`);

        // Seed data if empty
        const User = (await import('./models/User')).default;
        const userCount = await User.countDocuments();
        if (userCount === 0) {
            console.log('Running initial database seed for MongoDB...');
            await seedData();
        }

        server.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        });
    } catch (err) {
        console.error('\n❌ MongoDB Connection Error ❌');
        console.error('Details:', err);
    }
}

startServer();
