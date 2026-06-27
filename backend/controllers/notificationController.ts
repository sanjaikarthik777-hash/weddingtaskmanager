import { Response } from 'express';
import { dbService } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

export async function getNotifications(req: AuthenticatedRequest, res: Response) {
  try {
    const notifications = await dbService.notifications.find();
    // Sort by newest first
    const sorted = notifications.sort((a: any, b: any) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    res.json(sorted);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function markRead(req: AuthenticatedRequest, res: Response) {
  try {
    const updated = await dbService.notifications.findByIdAndUpdate(req.params.id, { read: true });
    if (!updated) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function markAllRead(req: AuthenticatedRequest, res: Response) {
  try {
    const notifications = await dbService.notifications.find((n: any) => !n.read);
    for (const n of notifications) {
      await dbService.notifications.findByIdAndUpdate(n.id, { read: true });
    }
    res.json({ message: 'All notifications marked as read.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
