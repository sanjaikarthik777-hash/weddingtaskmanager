import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { TimelineService } from '../services/timelineService';

export async function getTimeline(req: AuthenticatedRequest, res: Response) {
  try {
    const timeline = await TimelineService.getAllTimeline();
    
    // Sort timeline milestones by Date or order
    const sorted = timeline.sort((a: any, b: any) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    
    res.json(sorted);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateMilestone(req: AuthenticatedRequest, res: Response) {
  try {
    const updates = req.body;
    
    if (updates.checklist) {
      const completed = updates.checklist.filter((c: any) => c.completed).length;
      updates.progress = updates.checklist.length > 0 
        ? Math.round((completed / updates.checklist.length) * 100) 
        : 0;
    }

    const updated = await TimelineService.updateMilestone(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Milestone not found.' });
      return;
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
