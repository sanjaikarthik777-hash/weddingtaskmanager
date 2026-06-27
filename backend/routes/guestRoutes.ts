import { Router } from 'express';
import {
  getGuests,
  createGuest,
  updateGuest,
  deleteGuest,
  exportGuests
} from '../controllers/guestController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.get('/', getGuests as any);
router.get('/export', exportGuests as any);
router.post('/', createGuest as any);
router.put('/:id', updateGuest as any);
router.delete('/:id', deleteGuest as any);

export { router as guestRouter };
