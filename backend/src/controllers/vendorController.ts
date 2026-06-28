import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { VendorService } from '../services/vendorService';
import { BudgetService } from '../services/budgetService';

export async function getVendors(req: AuthenticatedRequest, res: Response) {
  try {
    const vendors = await VendorService.getAllVendors();
    res.json(vendors);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createVendor(req: AuthenticatedRequest, res: Response) {
  try {
    const data = req.body;
    const newVendor = await VendorService.createVendor({
      ...data,
      budgetAmount: Number(data.budgetAmount) || 0,
      paidAmount: Number(data.paidAmount) || 0,
      paymentStatus: data.paymentStatus || 'Pending',
    });

    // Automatically sync to budget entries if we can
    const budgetCategory = data.category;
    if (budgetCategory) {
      const budgetItems = await BudgetService.getAllItems();
      const budgetEntry = budgetItems.find((b: any) => b.category.toLowerCase() === budgetCategory.toLowerCase());
      if (budgetEntry) {
        await BudgetService.updateItem(budgetEntry.id, {
          actual: (budgetEntry.actual || 0) + (Number(data.budgetAmount) || 0),
          paid: (budgetEntry.paid || 0) + (Number(data.paidAmount) || 0),
        });
      } else {
        await BudgetService.createItem({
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

    const updated = await VendorService.updateVendor(req.params.id, updates);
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
    const deleted = await VendorService.deleteVendor(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Vendor not found.' });
      return;
    }
    res.json({ message: 'Vendor deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
