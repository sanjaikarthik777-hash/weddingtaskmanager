import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { BudgetService } from '../services/budgetService';

export async function getBudget(req: AuthenticatedRequest, res: Response) {
  try {
    const budget = await BudgetService.getAllItems();
    res.json(budget);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createBudgetEntry(req: AuthenticatedRequest, res: Response) {
  try {
    const data = req.body;
    const newItem = await BudgetService.createItem({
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

    const updated = await BudgetService.updateItem(req.params.id, updates);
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
    const deleted = await BudgetService.deleteItem(req.params.id);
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
    const summary = await BudgetService.getSummary();
    const remaining = Math.max(0, summary.estimated - summary.actual);
    const pendingPayments = Math.max(0, summary.actual - summary.paid);

    res.json({
      estimated: summary.estimated,
      actual: summary.actual,
      paid: summary.paid,
      remaining,
      pendingPayments,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
