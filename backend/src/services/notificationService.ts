import { dbService } from '../config/db';

export class NotificationService {
  static async getAllNotifications() {
    return dbService.notifications.find();
  }

  static async markAllRead() {
    const unread = await dbService.notifications.find((n: any) => !n.read);
    for (const n of unread) {
      await dbService.notifications.findByIdAndUpdate(n.id, { read: true });
    }
    return true;
  }

  static async markSingleRead(id: string) {
    return dbService.notifications.findByIdAndUpdate(id, { read: true });
  }

  static async createNotification(data: any) {
    return dbService.notifications.create({
      text: data.text,
      type: data.type || 'info',
      read: false,
    });
  }
}
