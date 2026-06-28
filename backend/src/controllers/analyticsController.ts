import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AnalyticsService } from '../services/analyticsService';

export async function getDashboardAnalytics(req: AuthenticatedRequest, res: Response) {
  try {
    const analytics = await AnalyticsService.getDashboardAnalytics();
    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
