import { Router } from 'express';
import { getNotifications, markRead, markAllRead } from '../controllers/notificationController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.get('/', getNotifications as any);
router.patch('/mark-all-read', markAllRead as any);
router.patch('/:id/read', markRead as any);

export { router as notificationRouter };
