import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AIService } from '../services/aiService';

export async function askPlannerAI(req: AuthenticatedRequest, res: Response) {
  const { prompt } = req.body;
  if (!prompt) {
    res.status(400).json({ error: 'Prompt is required.' });
    return;
  }

  try {
    const plan = AIService.generateLocalWeddingPlan(prompt);
    
    // Simulating delay for premium AI feel
    setTimeout(() => {
      res.json({
        response: `✨ I have successfully generated a bespoke wedding design blueprint tailored to your request: "${prompt}".\n\nI have allocated a total budget of **₹${(plan.meta.budgetLimit / 100000).toFixed(1)} Lakhs** across core luxury categories, structured a **${plan.timeline.length}-phase timeline journey** spanning the next 5 months, and populated a detailed task checklist for **${plan.meta.guestCount} guests** styled around a gorgeous **${plan.meta.themeName}** aesthetic. Click "Apply Plan" to overwrite your workspace and start using this template!`,
        plan
      });
    }, 1200);

  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function applyAIPlan(req: AuthenticatedRequest, res: Response) {
  const { plan } = req.body;
  if (!plan) {
    res.status(400).json({ error: 'Plan payload is required.' });
    return;
  }

  try {
    await AIService.applyPlan(req.user?.id, plan);
    res.json({ message: 'AI Plan applied successfully! Dashboard updated.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
