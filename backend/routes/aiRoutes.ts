import { Router } from 'express';
import { askPlannerAI, applyAIPlan } from '../controllers/aiController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.post('/chat', askPlannerAI as any);
router.post('/apply', applyAIPlan as any);

export { router as aiRouter };
