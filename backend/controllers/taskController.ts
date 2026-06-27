import { Response } from 'express';
import { dbService } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

export async function getTasks(req: AuthenticatedRequest, res: Response) {
  try {
    const showArchived = req.query.archived === 'true';
    const tasks = await dbService.tasks.find((t: any) => {
      const archivedMatch = showArchived ? t.isArchived === true : !t.isArchived;
      return archivedMatch && !t.isDeleted;
    });
    res.json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getTaskById(req: AuthenticatedRequest, res: Response) {
  try {
    const task = await dbService.tasks.findById(req.params.id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.json(task);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createTask(req: AuthenticatedRequest, res: Response) {
  try {
    const taskData = req.body;
    const newTask = await dbService.tasks.create({
      ...taskData,
      isArchived: false,
      isDeleted: false,
      checklist: taskData.checklist || [],
      progress: calculateProgress(taskData.checklist || []),
      comments: [],
    });
    res.status(201).json(newTask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateTask(req: AuthenticatedRequest, res: Response) {
  try {
    const updates = req.body;
    
    // Auto calculate progress if checklist is updated
    if (updates.checklist) {
      updates.progress = calculateProgress(updates.checklist);
    }

    const updated = await dbService.tasks.findByIdAndUpdate(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function archiveTask(req: AuthenticatedRequest, res: Response) {
  try {
    const updated = await dbService.tasks.findByIdAndUpdate(req.params.id, { isArchived: true });
    if (!updated) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.json({ message: 'Task archived successfully.', task: updated });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function restoreTask(req: AuthenticatedRequest, res: Response) {
  try {
    const updated = await dbService.tasks.findByIdAndUpdate(req.params.id, { isArchived: false });
    if (!updated) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.json({ message: 'Task restored successfully.', task: updated });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function duplicateTask(req: AuthenticatedRequest, res: Response) {
  try {
    const task = await dbService.tasks.findById(req.params.id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const duplicated = await dbService.tasks.create({
      ...task,
      id: undefined, // let database generate new id
      name: `Copy of ${task.name}`,
      createdAt: undefined,
      updatedAt: undefined,
      status: 'Planning', // Reset status of duplicated task
    });

    res.status(201).json(duplicated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteTask(req: AuthenticatedRequest, res: Response) {
  try {
    const deleted = await dbService.tasks.findByIdAndUpdate(req.params.id, { isDeleted: true });
    if (!deleted) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.json({ message: 'Task deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// Comments implementation
export async function addComment(req: AuthenticatedRequest, res: Response) {
  try {
    const { text, emoji, attachments } = req.body;
    const task = await dbService.tasks.findById(req.params.id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const comment = await dbService.comments.create({
      taskId: req.params.id,
      user: req.user?.name || 'Anonymous',
      email: req.user?.email || '',
      text,
      emoji: emoji || '',
      attachments: attachments || [],
      replies: [],
    });

    // Link comment ID to task
    const commentsList = task.comments || [];
    commentsList.push(comment.id);
    await dbService.tasks.findByIdAndUpdate(task.id, { comments: commentsList });

    res.status(201).json(comment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getComments(req: AuthenticatedRequest, res: Response) {
  try {
    const comments = await dbService.comments.find((c: any) => c.taskId === req.params.id);
    res.json(comments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteComment(req: AuthenticatedRequest, res: Response) {
  try {
    const { id, commentId } = req.params;
    const task = await dbService.tasks.findById(id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    await dbService.comments.findByIdAndDelete(commentId);

    const commentsList = (task.comments || []).filter((cid: string) => cid !== commentId);
    await dbService.tasks.findByIdAndUpdate(task.id, { comments: commentsList });

    res.json({ message: 'Comment deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

function calculateProgress(checklist: any[]): number {
  if (!checklist || checklist.length === 0) return 0;
  const completed = checklist.filter((item: any) => item.completed).length;
  return Math.round((completed / checklist.length) * 100);
}
