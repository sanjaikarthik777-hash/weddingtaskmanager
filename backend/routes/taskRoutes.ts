import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  archiveTask,
  restoreTask,
  duplicateTask,
  addComment,
  getComments,
  deleteComment
} from '../controllers/taskController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// Secure all task endpoints
router.use(authMiddleware as any);

router.get('/', getTasks as any);
router.get('/:id', getTaskById as any);
router.post('/', createTask as any);
router.put('/:id', updateTask as any);
router.delete('/:id', deleteTask as any);

router.patch('/:id/archive', archiveTask as any);
router.patch('/:id/restore', restoreTask as any);
router.post('/:id/duplicate', duplicateTask as any);

// Comments
router.post('/:id/comments', addComment as any);
router.get('/:id/comments', getComments as any);
router.delete('/:id/comments/:commentId', deleteComment as any);

export { router as taskRouter };
