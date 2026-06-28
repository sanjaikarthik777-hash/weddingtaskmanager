import { Response, Request } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { NotificationService } from '../services/notificationService';

export async function getNotifications(req: AuthenticatedRequest, res: Response) {
  try {
    const notifications = await NotificationService.getAllNotifications();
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
    const updated = await NotificationService.markSingleRead(req.params.id);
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
    await NotificationService.markAllRead();
    res.json({ message: 'All notifications marked as read.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createNotification(req: Request, res: Response) {
  try {
    const newNotif = await NotificationService.createNotification(req.body);
    res.status(201).json(newNotif);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
