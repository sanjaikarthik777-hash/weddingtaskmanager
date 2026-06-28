import { dbService } from '../config/db';

export class AnalyticsService {
  static async getDashboardAnalytics() {
    const tasks = await dbService.tasks.find((t: any) => !t.isDeleted);
    const budgetItems = await dbService.budget.find();
    const guests = await dbService.guests.find();
    const vendors = await dbService.vendors.find();
    const timeline = await dbService.timeline.find();

    // Tasks calculation
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t: any) => t.status === 'Completed').length;
    const pendingTasks = totalTasks - completedTasks;
    const overdueTasks = tasks.filter((t: any) => {
      if (t.status === 'Completed') return false;
      return t.dueDate && new Date(t.dueDate) < new Date();
    }).length;

    // Budget calculation
    const totalEstimated = budgetItems.reduce((sum: number, item: any) => sum + (Number(item.estimated) || 0), 0);
    const totalActual = budgetItems.reduce((sum: number, item: any) => sum + (Number(item.actual) || 0), 0);
    const totalPaid = budgetItems.reduce((sum: number, item: any) => sum + (Number(item.paid) || 0), 0);

    // Guests calculation
    const totalGuests = guests.length;
    const attendingGuests = guests.filter((g: any) => g.rsvpStatus === 'Yes').length;
    const pendingGuests = guests.filter((g: any) => g.rsvpStatus === 'Pending').length;

    // Vendors calculation
    const totalVendors = vendors.length;
    const paidVendors = vendors.filter((v: any) => v.paymentStatus === 'Fully Paid').length;
    const pendingVendors = totalVendors - paidVendors;

    // Timeline calculation
    const completedMilestones = timeline.filter((m: any) => m.status === 'Completed').length;
    const timelineProgress = timeline.length > 0 ? Math.round((completedMilestones / timeline.length) * 100) : 0;

    return {
      tasks: {
        total: totalTasks,
        completed: completedTasks,
        pending: pendingTasks,
        overdue: overdueTasks,
      },
      budget: {
        estimated: totalEstimated,
        actual: totalActual,
        paid: totalPaid,
        remaining: Math.max(0, totalEstimated - totalActual),
      },
      guests: {
        total: totalGuests,
        yes: attendingGuests,
        pending: pendingGuests,
      },
      vendors: {
        total: totalVendors,
        paid: paidVendors,
        pending: pendingVendors,
      },
      timeline: {
        progress: timelineProgress,
      }
    };
  }
}
