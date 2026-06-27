import { Router } from 'express';
import {
  getBudget,
  createBudgetEntry,
  updateBudgetEntry,
  deleteBudgetEntry,
  getBudgetSummary
} from '../controllers/budgetController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.use(authMiddleware as any);

router.get('/', getBudget as any);
router.get('/summary', getBudgetSummary as any);
router.post('/', createBudgetEntry as any);
router.put('/:id', updateBudgetEntry as any);
router.delete('/:id', deleteBudgetEntry as any);

export { router as budgetRouter };
