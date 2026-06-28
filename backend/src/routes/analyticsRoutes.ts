import { Router } from 'express';
import { getDashboardAnalytics } from '../controllers/analyticsController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.get('/dashboard', authMiddleware as any, getDashboardAnalytics as any);

export { router as analyticsRouter };
