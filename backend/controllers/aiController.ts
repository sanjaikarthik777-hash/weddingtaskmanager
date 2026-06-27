import { Request, Response } from 'express';
import { dbService } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

// Standard rule-based generator when no API key is present
function generateLocalWeddingPlan(prompt: string) {
  // Parse budget (defaults to ₹20 Lakhs if not parsed)
  let budget = 2000000;
  const lakhMatch = prompt.match(/(\d+(?:\.\d+)?)\s*(?:Lakh|Lakhs|Lac|Lacs|L)/i);
  const numberMatch = prompt.match(/(?:₹|Rs\.?|INR)?\s*(\d{5,9})/i);
  
  if (lakhMatch) {
    budget = parseFloat(lakhMatch[1]) * 100000;
  } else if (numberMatch) {
    budget = parseInt(numberMatch[1], 10);
  }

  // Parse guests (defaults to 200)
  let guests = 200;
  const guestMatch = prompt.match(/(\d+)\s*(?:guests?|people|members|pax)/i);
  if (guestMatch) {
    guests = parseInt(guestMatch[1], 10);
  }

  // Parse style/theme
  let theme = 'rose_gold';
  let themeName = 'Rose Gold Elegance';
  let isTraditional = /tradition|traditional|indian|desi|classic/i.test(prompt);
  let isBeach = /beach|sea|sunset|coastal/i.test(prompt);
  let isModern = /modern|minimal|chic|contemporary/i.test(prompt);

  if (isTraditional) {
    theme = 'champagne';
    themeName = 'Royal Gold & Marigold Tradition';
  } else if (isBeach) {
    theme = 'glass';
    themeName = 'Ocean Breeze Sunset Glass';
  } else if (isModern) {
    theme = 'royal_navy';
    themeName = 'Midnight Navy & Platinum Modern';
  }

  // Budget allocation percentages
  const allocations = [
    { category: 'Venue', pct: 0.35, notes: 'Includes ballroom rental and lighting.' },
    { category: 'Catering', pct: 0.28, notes: `Buffet and live stations for ${guests} guests.` },
    { category: 'Decoration', pct: 0.12, notes: `${themeName} themed staging and table setups.` },
    { category: 'Photography', pct: 0.08, notes: 'Cinematic photo + 3-minute highlight video.' },
    { category: 'Shopping', pct: 0.07, notes: 'Bride Couture fittings and groom suit fittings.' },
    { category: 'Invitations', pct: 0.03, notes: 'Digital wedding page with custom RSVP QR code.' },
    { category: 'Entertainment', pct: 0.05, notes: 'Sound system, mic setups, DJ, and stage gear.' },
    { category: 'Others', pct: 0.02, notes: 'Legal documents, wedding favors, emergency funds.' }
  ];

  const budgetPlan = allocations.map((a, idx) => ({
    id: `ai-b-${idx}`,
    category: a.category,
    estimated: Math.round(budget * a.pct),
    actual: 0,
    paid: 0,
    status: 'Pending',
    notes: a.notes
  }));

  // Generate Timeline Milestones
  const timelineMilestones = [
    { id: 'ai-t-1', phaseName: 'Venue Booking', date: getFutureDate(30), status: 'Planning', progress: 0, notes: 'Lock down primary venue and pay security deposit.' },
    { id: 'ai-t-2', phaseName: 'Shopping', date: getFutureDate(60), status: 'Planning', progress: 0, notes: `Tailoring custom dresses matching ${themeName} color scheme.` },
    { id: 'ai-t-3', phaseName: 'Invitation', date: getFutureDate(90), status: 'Planning', progress: 0, notes: `Send invitation links to all ${guests} guests.` },
    { id: 'ai-t-4', phaseName: 'Wedding Preparation', date: getFutureDate(120), status: 'Planning', progress: 0, notes: 'Rehearsals, decorator soundcheck, and caterer menu lock.' },
    { id: 'ai-t-5', phaseName: 'The Wedding Day', date: getFutureDate(150), status: 'Pending', progress: 0, notes: 'Exchange of vows, photo sessions, and grand reception dinner.' }
  ];

  // Custom AI Tasks
  const tasks: any[] = [];
  
  // Base Tasks
  tasks.push({
    name: 'Secure Primary Venue & Pay Booking Deposit',
    description: 'Ensure venue matches theme colors. Confirm power back-up, catering prep room, and sound permits.',
    category: 'Venue',
    priority: 'High',
    status: 'Planning',
    dueDate: getFutureDate(25),
    weddingPhase: 'Venue Booking',
    assignedMember: 'Julian',
    budget: Math.round(budget * 0.15),
    checklist: [
      { id: 'c1', text: 'Visit and verify seating capacity', completed: false },
      { id: 'c2', text: 'Verify fire safety and catering space', completed: false },
      { id: 'c3', text: 'Transfer booking token advance', completed: false }
    ],
    progress: 0,
    tags: ['venue', 'deposit'],
    colorLabel: '#0F172A',
  });

  tasks.push({
    name: `Select Floral & Fabrics for ${themeName} Theme`,
    description: `Create a luxurious decor moodboard focusing on ${theme} style. Arrange florals, lighting, and table napkins.`,
    category: 'Decoration',
    priority: 'High',
    status: 'Planning',
    dueDate: getFutureDate(45),
    weddingPhase: 'Venue Booking',
    assignedMember: 'Sophia',
    budget: Math.round(budget * 0.10),
    checklist: [
      { id: 'c4', text: 'Draw stage backdrop layout', completed: false },
      { id: 'c5', text: 'Approve flower centerpieces', completed: false }
    ],
    progress: 0,
    tags: ['decor', theme],
    colorLabel: '#B76E79',
  });

  // Category specific tasks
  if (isTraditional) {
    tasks.push({
      name: 'Hire Traditional Mehendi & Haldi Artists',
      description: 'Book bridal mehendi professionals. Order organic marigold petals, dry ice effects for entry, and yellow haldi bowls.',
      category: 'Mehendi',
      priority: 'Medium',
      status: 'Planning',
      dueDate: getFutureDate(75),
      weddingPhase: 'Shopping',
      assignedMember: 'Sophia',
      budget: Math.round(budget * 0.02),
      checklist: [
        { id: 'c6', text: 'Approve bridal mehendi designs', completed: false },
        { id: 'c7', text: 'Order haldi dress for bride and groom', completed: false }
      ],
      progress: 0,
      tags: ['haldi', 'mehendi', 'tradition'],
      colorLabel: '#D4AF37',
    });
    tasks.push({
      name: 'Arrange DJ & Choreographer for Sangeet Night',
      description: 'Prepare a list of family dance performances. Schedule weekly practice slots. Review sound system setups.',
      category: 'Sangeet',
      priority: 'High',
      status: 'Planning',
      dueDate: getFutureDate(110),
      weddingPhase: 'Invitation',
      assignedMember: 'Julian',
      budget: Math.round(budget * 0.05),
      checklist: [
        { id: 'c8', text: 'Finalize track list', completed: false },
        { id: 'c9', text: 'Setup sound and smoke machines', completed: false }
      ],
      progress: 0,
      tags: ['dance', 'party'],
      colorLabel: '#C8B6FF',
    });
  } else if (isBeach) {
    tasks.push({
      name: 'Acquire Beach Zoning Permits & Windproofing Decor',
      description: 'Acquire official coastal council permits. Anchor all tents and floral arches securely against sea breeze.',
      category: 'Venue',
      priority: 'High',
      status: 'Planning',
      dueDate: getFutureDate(40),
      weddingPhase: 'Venue Booking',
      assignedMember: 'Julian',
      budget: Math.round(budget * 0.03),
      checklist: [
        { id: 'ca', text: 'Submit zoning form to city hall', completed: false },
        { id: 'cb', text: 'Order heavyweight arch bases', completed: false }
      ],
      progress: 0,
      tags: ['permit', 'beach'],
      colorLabel: '#2E8B57',
    });
  }

  tasks.push({
    name: `Setup Digital RSVP System for ${guests} Guests`,
    description: 'Build online RSVP page. Categorize guest seating, meal selections, and generate downloadable digital tickets.',
    category: 'Invitation',
    priority: 'Medium',
    status: 'Planning',
    dueDate: getFutureDate(80),
    weddingPhase: 'Invitation',
    assignedMember: 'Sophia',
    budget: Math.round(budget * 0.02),
    checklist: [
      { id: 'cc', text: 'Input guest list template', completed: false },
      { id: 'cd', text: 'Test RSVP form submission', completed: false }
    ],
    progress: 0,
    tags: ['rsvp', 'invites'],
    colorLabel: '#D4AF37',
  });

  return {
    budget: budgetPlan,
    timeline: timelineMilestones,
    tasks,
    meta: {
      budgetLimit: budget,
      guestCount: guests,
      theme,
      themeName,
      title: `Plan: Custom ${themeName} Wedding`
    }
  };
}

function getFutureDate(daysAhead: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().split('T')[0];
}

export async function askPlannerAI(req: AuthenticatedRequest, res: Response) {
  const { prompt } = req.body;
  if (!prompt) {
    res.status(400).json({ error: 'Prompt is required.' });
    return;
  }

  try {
    // Generate custom plan locally
    const plan = generateLocalWeddingPlan(prompt);
    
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

// Applies the generated AI plan (overwrites existing tasks/budget/timeline for demo purposes)
export async function applyAIPlan(req: AuthenticatedRequest, res: Response) {
  const { plan } = req.body;
  if (!plan) {
    res.status(400).json({ error: 'Plan payload is required.' });
    return;
  }

  try {
    // 1. Update user settings (budgetLimit and theme)
    if (req.user) {
      await dbService.users.findByIdAndUpdate(req.user.id, {
        budgetLimit: plan.meta.budgetLimit,
        theme: plan.meta.theme,
      });
    }

    // 2. Clear old tasks, timeline, budget
    const oldTasks = await dbService.tasks.find();
    for (const t of oldTasks) {
      await dbService.tasks.findByIdAndDelete(t.id);
    }

    const oldTimeline = await dbService.timeline.find();
    for (const m of oldTimeline) {
      await dbService.timeline.findByIdAndDelete(m.id);
    }

    const oldBudget = await dbService.budget.find();
    for (const b of oldBudget) {
      await dbService.budget.findByIdAndDelete(b.id);
    }

    // 3. Insert new data
    for (const m of plan.timeline) {
      await dbService.timeline.create(m);
    }

    for (const b of plan.budget) {
      await dbService.budget.create(b);
    }

    for (const t of plan.tasks) {
      await dbService.tasks.create(t);
    }

    // 4. Create notification
    await dbService.notifications.create({
      text: `🤖 AI Assistant applied new plan template: "${plan.meta.themeName}"`,
      type: 'task',
      read: false,
      createdAt: new Date().toISOString()
    });

    res.json({ message: 'AI Plan applied successfully! Dashboard updated.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
