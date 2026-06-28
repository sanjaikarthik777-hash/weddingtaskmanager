import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { GuestService } from '../services/guestService';

export async function getGuests(req: AuthenticatedRequest, res: Response) {
  try {
    const guests = await GuestService.getAllGuests();
    res.json(guests);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createGuest(req: AuthenticatedRequest, res: Response) {
  try {
    const data = req.body;
    const nameSlug = data.name ? data.name.toUpperCase().replace(/\s+/g, '-') : 'GUEST';
    const randomHash = Math.random().toString(36).substring(2, 6).toUpperCase();
    
    const newGuest = await GuestService.createGuest({
      ...data,
      invitationStatus: data.invitationStatus || 'Draft',
      rsvpStatus: data.rsvpStatus || 'Pending',
      tableAssignment: data.tableAssignment || 'Unassigned',
      mealPreference: data.mealPreference || 'Vegetarian',
      qrCode: `GUEST-${nameSlug}-${randomHash}`,
    });
    res.status(201).json(newGuest);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateGuest(req: AuthenticatedRequest, res: Response) {
  try {
    const updated = await GuestService.updateGuest(req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ error: 'Guest not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteGuest(req: AuthenticatedRequest, res: Response) {
  try {
    const deleted = await GuestService.deleteGuest(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Guest not found.' });
      return;
    }
    res.json({ message: 'Guest deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function exportGuests(req: AuthenticatedRequest, res: Response) {
  try {
    const guests = await GuestService.getAllGuests();
    
    // Create CSV content
    const headers = 'Name,Phone,Email,Family Group,Meal Preference,Invitation Status,RSVP Status,Table Assignment,QR Code\n';
    const rows = guests.map((g: any) => {
      const escape = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
      return [
        escape(g.name),
        escape(g.phone),
        escape(g.email),
        escape(g.familyGroup),
        escape(g.mealPreference),
        escape(g.invitationStatus),
        escape(g.rsvpStatus),
        escape(g.tableAssignment),
        escape(g.qrCode),
      ].join(',');
    }).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=wedding_guests_list.csv');
    res.status(200).send(headers + rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
