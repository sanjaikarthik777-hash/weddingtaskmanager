import { dbService } from '../config/db';

export class BudgetService {
  static async getSummary() {
    const items = await dbService.budget.find();
    const estimated = items.reduce((sum: number, item: any) => sum + (Number(item.estimated) || 0), 0);
    const actual = items.reduce((sum: number, item: any) => sum + (Number(item.actual) || 0), 0);
    const paid = items.reduce((sum: number, item: any) => sum + (Number(item.paid) || 0), 0);
    return { estimated, actual, paid };
  }

  static async getAllItems() {
    return dbService.budget.find();
  }

  static async createItem(data: any) {
    return dbService.budget.create(data);
  }

  static async updateItem(id: string, updates: any) {
    return dbService.budget.findByIdAndUpdate(id, updates);
  }

  static async deleteItem(id: string) {
    return dbService.budget.findByIdAndDelete(id);
  }
}
