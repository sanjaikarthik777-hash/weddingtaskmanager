import { Response } from 'express';
import { dbService } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

export async function getVendors(req: AuthenticatedRequest, res: Response) {
  try {
    const vendors = await dbService.vendors.find();
    res.json(vendors);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createVendor(req: AuthenticatedRequest, res: Response) {
  try {
    const data = req.body;
    const newVendor = await dbService.vendors.create({
      ...data,
      budgetAmount: Number(data.budgetAmount) || 0,
      paidAmount: Number(data.paidAmount) || 0,
      paymentStatus: data.paymentStatus || 'Pending',
    });

    // Automatically sync to budget entries if we can
    const budgetCategory = data.category;
    if (budgetCategory) {
      const budgetEntry = await dbService.budget.findOne((b: any) => b.category.toLowerCase() === budgetCategory.toLowerCase());
      if (budgetEntry) {
        await dbService.budget.findByIdAndUpdate(budgetEntry.id, {
          actual: (budgetEntry.actual || 0) + (Number(data.budgetAmount) || 0),
          paid: (budgetEntry.paid || 0) + (Number(data.paidAmount) || 0),
        });
      } else {
        await dbService.budget.create({
          category: budgetCategory,
          estimated: Number(data.budgetAmount) || 0,
          actual: Number(data.budgetAmount) || 0,
          paid: Number(data.paidAmount) || 0,
          status: 'In Progress',
          notes: `Vendor ${data.name} auto-synced.`,
        });
      }
    }

    res.status(201).json(newVendor);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateVendor(req: AuthenticatedRequest, res: Response) {
  try {
    const updates = req.body;
    if (updates.budgetAmount !== undefined) updates.budgetAmount = Number(updates.budgetAmount);
    if (updates.paidAmount !== undefined) updates.paidAmount = Number(updates.paidAmount);

    const updated = await dbService.vendors.findByIdAndUpdate(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Vendor not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteVendor(req: AuthenticatedRequest, res: Response) {
  try {
    const deleted = await dbService.vendors.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Vendor not found.' });
      return;
    }
    res.json({ message: 'Vendor deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
