import { Response } from 'express';
import { dbService } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

export async function getBudget(req: AuthenticatedRequest, res: Response) {
  try {
    const budget = await dbService.budget.find();
    res.json(budget);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createBudgetEntry(req: AuthenticatedRequest, res: Response) {
  try {
    const data = req.body;
    const newItem = await dbService.budget.create({
      ...data,
      estimated: Number(data.estimated) || 0,
      actual: Number(data.actual) || 0,
      paid: Number(data.paid) || 0,
    });
    res.status(201).json(newItem);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateBudgetEntry(req: AuthenticatedRequest, res: Response) {
  try {
    const updates = req.body;
    if (updates.estimated !== undefined) updates.estimated = Number(updates.estimated);
    if (updates.actual !== undefined) updates.actual = Number(updates.actual);
    if (updates.paid !== undefined) updates.paid = Number(updates.paid);

    const updated = await dbService.budget.findByIdAndUpdate(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Budget item not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteBudgetEntry(req: AuthenticatedRequest, res: Response) {
  try {
    const deleted = await dbService.budget.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Budget item not found.' });
      return;
    }
    res.json({ message: 'Budget entry deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getBudgetSummary(req: AuthenticatedRequest, res: Response) {
  try {
    const budget = await dbService.budget.find();
    let totalEstimated = 0;
    let totalActual = 0;
    let totalPaid = 0;

    for (const b of budget) {
      totalEstimated += b.estimated || 0;
      totalActual += b.actual || 0;
      totalPaid += b.paid || 0;
    }

    const remaining = Math.max(0, totalEstimated - totalActual);
    const pendingPayments = Math.max(0, totalActual - totalPaid);

    res.json({
      estimated: totalEstimated,
      actual: totalActual,
      paid: totalPaid,
      remaining,
      pendingPayments,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
