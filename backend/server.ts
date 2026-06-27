import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import path from 'path';
import { connectDB, dbService } from './config/db';

// Controllers
import { authRouter } from './routes/authRoutes';
import { taskRouter } from './routes/taskRoutes';
import { budgetRouter } from './routes/budgetRoutes';
import { guestRouter } from './routes/guestRoutes';
import { vendorRouter } from './routes/vendorRoutes';
import { timelineRouter } from './routes/timelineRoutes';
import { aiRouter } from './routes/aiRoutes';
import { notificationRouter } from './routes/notificationRoutes';

// Sockets
import { setupSockets } from './sockets';

// Seed utility
import { seedDatabase } from './config/seed';

dotenv.config();

const app = express();
const server = http.createServer(app);

// CORS config
const corsOptions = {
  origin: '*', // For local development, allow any origin. In production, configure explicitly.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
const uploadsDir = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadsDir));

// API routes
app.use('/api/auth', authRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/budget', budgetRouter);
app.use('/api/guests', guestRouter);
app.use('/api/vendors', vendorRouter);
app.use('/api/timeline', timelineRouter);
app.use('/api/ai', aiRouter);
app.use('/api/notifications', notificationRouter);

// Global test route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', database: dbService.isMongo ? 'mongodb' : 'json-file' });
});

// Setup Sockets
const io = new Server(server, {
  cors: corsOptions,
});
setupSockets(io);

// Start server
const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  await seedDatabase();
  
  server.listen(PORT, () => {
    console.log(`✨ EverAfter AI Server listening on http://localhost:${PORT}`);
  });
}

start();
