import { Router } from 'express';
import { getTimeline, updateMilestone } from '../controllers/timelineController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.get('/', getTimeline as any);
router.put('/:id', updateMilestone as any);

export { router as timelineRouter };
