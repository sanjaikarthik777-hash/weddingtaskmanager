import express from 'express';
import cors from 'cors';
import path from 'path';

// Routes
import { authRouter } from './routes/authRoutes';
import { taskRouter } from './routes/taskRoutes';
import { budgetRouter } from './routes/budgetRoutes';
import { guestRouter } from './routes/guestRoutes';
import { vendorRouter } from './routes/vendorRoutes';
import { timelineRouter } from './routes/timelineRoutes';
import { aiRouter } from './routes/aiRoutes';
import { notificationRouter } from './routes/notificationRoutes';
import { analyticsRouter } from './routes/analyticsRoutes';
import { uploadRouter } from './routes/uploadRoutes';
import { dbService } from './config/db';

const app = express();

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
const uploadsDir = path.join(__dirname, '..', 'uploads');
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
app.use('/api/analytics', analyticsRouter);
app.use('/api/uploads', uploadRouter);

// Global health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', database: dbService.isMongo ? 'mongodb' : 'json-file' });
});

export { app, corsOptions };
