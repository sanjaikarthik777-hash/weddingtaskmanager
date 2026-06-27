import { Router } from 'express';
import {
  getVendors,
  createVendor,
  updateVendor,
  deleteVendor
} from '../controllers/vendorController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.get('/', getVendors as any);
router.post('/', createVendor as any);
router.put('/:id', updateVendor as any);
router.delete('/:id', deleteVendor as any);

export { router as vendorRouter };
