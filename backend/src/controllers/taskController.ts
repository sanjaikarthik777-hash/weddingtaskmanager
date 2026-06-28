import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { TaskService } from '../services/taskService';

export async function getTasks(req: AuthenticatedRequest, res: Response) {
  try {
    const showArchived = req.query.archived === 'true';
    const tasks = await TaskService.getAllTasks(showArchived);
    // filter deleted tasks locally if they exist in output
    const active = tasks.filter((t: any) => !t.isDeleted);
    res.json(active);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getTaskById(req: AuthenticatedRequest, res: Response) {
  try {
    const task = await TaskService.getTaskById(req.params.id);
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
    const newTask = await TaskService.createTask({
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

    const updated = await TaskService.updateTask(req.params.id, updates);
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
    const updated = await TaskService.updateTask(req.params.id, { isArchived: true });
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
    const updated = await TaskService.updateTask(req.params.id, { isArchived: false });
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
    const task = await TaskService.getTaskById(req.params.id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const duplicated = await TaskService.createTask({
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
    const deleted = await TaskService.updateTask(req.params.id, { isDeleted: true });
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
    const comment = await TaskService.addComment(
      req.params.id,
      req.user?.name || 'Anonymous',
      req.user?.email || '',
      text,
      emoji,
      attachments
    );

    if (!comment) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    res.status(201).json(comment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getComments(req: AuthenticatedRequest, res: Response) {
  try {
    const comments = await TaskService.getComments(req.params.id);
    res.json(comments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteComment(req: AuthenticatedRequest, res: Response) {
  try {
    const { id, commentId } = req.params;
    const success = await TaskService.deleteComment(id, commentId);
    if (!success) {
      res.status(404).json({ error: 'Task or comment not found.' });
      return;
    }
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
