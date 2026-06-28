import { dbService } from '../config/db';

export class TaskService {
  static async getAllTasks(archived: boolean = false) {
    return dbService.tasks.find((t: any) => archived ? !!t.isArchived : !t.isArchived);
  }

  static async getTaskById(id: string) {
    return dbService.tasks.findById(id);
  }

  static async createTask(data: any) {
    return dbService.tasks.create(data);
  }

  static async updateTask(id: string, updates: any) {
    return dbService.tasks.findByIdAndUpdate(id, updates);
  }

  static async deleteTask(id: string) {
    return dbService.tasks.findByIdAndDelete(id);
  }

  // Comments operations
  static async getComments(taskId: string) {
    return dbService.comments.find((c: any) => c.taskId === taskId);
  }

  static async addComment(taskId: string, user: string, email: string, text: string, emoji: string, attachments: any[]) {
    const task = await dbService.tasks.findById(taskId);
    if (!task) return null;

    const comment = await dbService.comments.create({
      taskId,
      user,
      email,
      text,
      emoji: emoji || '',
      attachments: attachments || [],
      replies: [],
    });

    const commentsList = task.comments || [];
    commentsList.push(comment.id);
    await dbService.tasks.findByIdAndUpdate(task.id, { comments: commentsList });
    return comment;
  }

  static async deleteComment(taskId: string, commentId: string) {
    const task = await dbService.tasks.findById(taskId);
    if (!task) return false;

    await dbService.comments.findByIdAndDelete(commentId);

    const commentsList = (task.comments || []).filter((cid: string) => cid !== commentId);
    await dbService.tasks.findByIdAndUpdate(task.id, { comments: commentsList });
    return true;
  }
}
