import bcrypt from 'bcryptjs';
import { dbService } from './db';

export async function seedDatabase() {
  console.log('🌱 Checking seed data...');

  // Helper to strip 'id' so Mongoose auto-assigns _id
  const strip = (obj: any) => {
    const { id, ...rest } = obj;
    return rest;
  };

  // 1. Seed Users
  const userCount = (await dbService.users.find()).length;
  if (userCount === 0) {
    console.log('👤 Seeding demo users...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    await dbService.users.create(strip({
      name: 'Julian & Sophia',
      email: 'demo@everafterai.com',
      password: hashedPassword,
      role: 'couple',
      isVerified: true,
      profilePic: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=150',
      weddingDate: '2026-09-12',
      budgetLimit: 2500000,
      theme: 'rose_gold',
      currency: 'INR',
    }));
    console.log('👤 Demo user Julian & Sophia created: demo@everafterai.com / password123');
  }

  // 2. Seed Timeline Milestones
  const timelineCount = (await dbService.timeline.find()).length;
  if (timelineCount === 0) {
    console.log('📅 Seeding timeline milestones...');
    const milestones = [
      { phaseName: 'Engagement', status: 'Completed', progress: 100, date: '2025-10-15', notes: 'Announced to family, ring ceremony at The Glass House.' },
      { phaseName: 'Venue Booking', status: 'Completed', progress: 100, date: '2025-12-01', notes: 'Royal Palace Grounds booked for Ceremony and Reception.' },
      { phaseName: 'Shopping', status: 'In Progress', progress: 50, date: '2026-03-10', notes: 'Bridal Couture in progress. Groom fittings scheduled.' },
      { phaseName: 'Invitation', status: 'In Progress', progress: 20, date: '2026-05-01', notes: 'Design locked. Printed cards & QR generation.' },
      { phaseName: 'Pre Wedding Shoot', status: 'Pending', progress: 0, date: '2026-06-15', notes: 'Locations: Udaipur Lake Palace and desert dunes.' },
      { phaseName: 'Mehendi & Haldi', status: 'Pending', progress: 0, date: '2026-09-10', notes: 'Rose garden theme. Marigold floral decorations.' },
      { phaseName: 'Sangeet', status: 'Pending', progress: 0, date: '2026-09-11', notes: 'DJ & Choreographer booked. Cocktail bar menu selected.' },
      { phaseName: 'Wedding', status: 'Pending', progress: 0, date: '2026-09-12', notes: 'The Big Day! Muhurtham at 10:00 AM.' },
      { phaseName: 'Reception', status: 'Pending', progress: 0, date: '2026-09-12', notes: 'Black-tie dinner. Champagne toast.' },
      { phaseName: 'Honeymoon', status: 'Pending', progress: 0, date: '2026-09-20', notes: 'Amalfi Coast, Italy booked.' },
    ];
    for (const m of milestones) await dbService.timeline.create(m);
  }

  // 3. Seed Tasks
  const taskCount = (await dbService.tasks.find()).length;
  if (taskCount === 0) {
    console.log('📋 Seeding initial tasks...');
    const tasks = [
      {
        name: 'Finalize Rose Gold & Champagne Color Scheme',
        description: 'Sync with the decorator to review color fabrics, ambient light colors, and stage backdrops.',
        category: 'Decoration', priority: 'High', status: 'Completed',
        dueDate: '2026-02-15', weddingPhase: 'Venue Booking', assignedMember: 'Sophia',
        budget: 50000,
        checklist: [
          { id: 'c1', text: 'Gather Pinterest inspiration board', completed: true },
          { id: 'c2', text: 'Select table runner fabrics', completed: true },
          { id: 'c3', text: 'Confirm floral color scheme with florist', completed: true },
        ],
        progress: 100, tags: ['decor', 'rose-gold'], colorLabel: '#B76E79',
      },
      {
        name: 'Design Elegant E-Invitations with QR Code',
        description: 'Design dynamic web page invitations. Embed personal story, timeline, RSVP form and map location.',
        category: 'Invitation', priority: 'High', status: 'In Progress',
        dueDate: '2026-07-15', weddingPhase: 'Invitation', assignedMember: 'Julian',
        budget: 35000,
        checklist: [
          { id: 'c4', text: 'Write welcome copy', completed: true },
          { id: 'c5', text: 'Generate QR code matching table seating', completed: false },
          { id: 'c6', text: 'Send test email to parents', completed: false },
        ],
        progress: 33, tags: ['invite', 'digital'], colorLabel: '#D4AF37',
      },
      {
        name: 'Select Videographer and Pre-Wedding Team',
        description: 'Schedule interviews with cinematic videographers. Review portfolios from royal themed photoshoots.',
        category: 'Photography', priority: 'Medium', status: 'Planning',
        dueDate: '2026-07-25', weddingPhase: 'Pre Wedding Shoot', assignedMember: 'Sophia',
        budget: 200000,
        checklist: [
          { id: 'c7', text: 'Review 3 photographer portfolios', completed: false },
          { id: 'c8', text: 'Book dates for Rajasthan pre-shoot', completed: false },
        ],
        progress: 0, tags: ['media', 'photography'], colorLabel: '#C8B6FF',
      },
      {
        name: 'Confirm Catering Menu & Live Cocktail Stations',
        description: 'Schedule a tasting session. Include live pasta stations, custom mocktails, and luxury plated desserts.',
        category: 'Catering', priority: 'High', status: 'Pending',
        dueDate: '2026-08-01', weddingPhase: 'Wedding Ceremony', assignedMember: 'Julian',
        budget: 650000,
        checklist: [
          { id: 'c9', text: 'Tasting session at caterers studio', completed: false },
          { id: 'c10', text: 'Define vegan & gluten-free options', completed: false },
        ],
        progress: 0, tags: ['food', 'bar'], colorLabel: '#2E8B57',
      },
      {
        name: 'Order Midnight Navy Tuxedos & Rose Gowns',
        description: 'Finalize measurements for groom, groomsmen, bride prepping robes and bridesmaids outfits.',
        category: 'Shopping', priority: 'Medium', status: 'Completed',
        dueDate: '2026-04-10', weddingPhase: 'Shopping', assignedMember: 'Sophia',
        budget: 150000,
        checklist: [
          { id: 'c11', text: 'Sophia fitting session 1', completed: true },
          { id: 'c12', text: 'Julian tailoring finalized', completed: true },
        ],
        progress: 100, tags: ['dress', 'shopping'], colorLabel: '#0F172A',
      },
    ];
    for (const t of tasks) await dbService.tasks.create(t);
  }

  // 4. Seed Guests
  const guestCount = (await dbService.guests.find()).length;
  if (guestCount === 0) {
    console.log('👨‍👩‍👧 Seeding guests list...');
    const guests = [
      { name: 'David & Olivia Sterling', phone: '+1 415-555-0192', email: 'sterling@example.com', familyGroup: 'Bride Family', mealPreference: 'Non-Vegetarian', invitationStatus: 'Sent', rsvpStatus: 'Yes', tableAssignment: 'Table 1 - Royal Orchid', qrCode: 'GUEST-STERLING-001' },
      { name: 'Nikhil & Ritu Sharma', phone: '+91 98765 43210', email: 'nikhil.sharma@example.com', familyGroup: 'Groom Family', mealPreference: 'Vegetarian', invitationStatus: 'Sent', rsvpStatus: 'Yes', tableAssignment: 'Table 2 - Jasmine', qrCode: 'GUEST-SHARMA-002' },
      { name: 'Aria Montgomery', phone: '+1 650-555-3211', email: 'aria.m@example.com', familyGroup: 'Friends', mealPreference: 'Vegan', invitationStatus: 'Sent', rsvpStatus: 'Pending', tableAssignment: 'Table 5 - Lavender', qrCode: 'GUEST-ARIA-003' },
      { name: 'Uncle George & Aunt Mary', phone: '+1 212-555-8932', email: 'mary.g@example.com', familyGroup: 'Bride Family', mealPreference: 'Vegetarian', invitationStatus: 'Sent', rsvpStatus: 'No', tableAssignment: 'Unassigned', qrCode: 'GUEST-MARY-004' },
      { name: 'Chef Marcus Vance', phone: '+1 312-555-1029', email: 'marcus.caterer@example.com', familyGroup: 'VIP Guests', mealPreference: 'Gluten-Free', invitationStatus: 'Sent', rsvpStatus: 'Yes', tableAssignment: 'Table 1 - Royal Orchid', qrCode: 'GUEST-MARCUS-005' },
    ];
    for (const g of guests) await dbService.guests.create(g);
  }

  // 5. Seed Vendors
  const vendorCount = (await dbService.vendors.find()).length;
  if (vendorCount === 0) {
    console.log('🏢 Seeding vendors...');
    const vendors = [
      { name: 'Luxe Floral Designs', phone: '+1 800-555-FLOW', email: 'contact@luxeflorals.com', website: 'luxeflorals.com', category: 'Florist', paymentStatus: 'Paid Deposit', bookingDate: '2025-11-20', budgetAmount: 120000, paidAmount: 40000, contract: 'contract_floral.pdf', reviews: '⭐️ 4.9 (Highly professional)', notes: 'Arrangements of white roses, eucalyptus leaves, and champagne lilies.' },
      { name: 'Royal Palace Grounds', phone: '+1 800-555-PALACE', email: 'events@royalvenue.com', website: 'royalpalacegrounds.com', category: 'Venue', paymentStatus: 'Fully Paid', bookingDate: '2025-12-01', budgetAmount: 850000, paidAmount: 850000, contract: 'invoice_venue_booking.pdf', reviews: '⭐️ 5.0 (Majestic ballroom, perfect service)', notes: 'Outdoor garden lawns and indoor mirror ballroom included.' },
      { name: 'Cinematic Memories Studio', phone: '+1 310-555-FILM', email: 'shoot@cinemamemories.com', website: 'cinematicmemories.com', category: 'Photographer', paymentStatus: 'Pending', bookingDate: '2026-03-01', budgetAmount: 300000, paidAmount: 0, contract: 'photog_terms.pdf', reviews: '⭐️ 4.8 (Incredible style)', notes: '2 drone operators, 3 main cameras, pre-shoot, wedding day video.' },
      { name: 'The Grand Feast Catering', phone: '+1 646-555-FEAST', email: 'chef@grandfeast.com', website: 'grandfeast.com', category: 'Caterer', paymentStatus: 'Paid Deposit', bookingDate: '2026-02-10', budgetAmount: 650000, paidAmount: 200000, contract: 'catering_agreement.pdf', reviews: '⭐️ 4.9 (Award winning menu tasting)', notes: 'Menu tailored for 400 guests, live cooking stations, and custom cakes.' },
    ];
    for (const v of vendors) await dbService.vendors.create(v);
  }

  // 6. Seed Budget Entries
  const budgetCount = (await dbService.budget.find()).length;
  if (budgetCount === 0) {
    console.log('💰 Seeding budget items...');
    const budgetItems = [
      { category: 'Venue', estimated: 900000, actual: 850000, paid: 850000, status: 'Completed', notes: 'Royal Palace Grounds booked.' },
      { category: 'Catering', estimated: 700000, actual: 650000, paid: 200000, status: 'In Progress', notes: 'Plated dinner + cocktail bar.' },
      { category: 'Photography', estimated: 350000, actual: 300000, paid: 0, status: 'Pending', notes: 'Cinematic package.' },
      { category: 'Decoration', estimated: 250000, actual: 230000, paid: 100000, status: 'In Progress', notes: 'Rose Gold & Floral Theme.' },
      { category: 'Shopping', estimated: 200000, actual: 180000, paid: 180000, status: 'Completed', notes: 'Bride & Groom wear.' },
      { category: 'Invitations', estimated: 50000, actual: 40000, paid: 20000, status: 'In Progress', notes: 'Digital invitations & RSVPs.' },
      { category: 'Entertainment', estimated: 150000, actual: 120000, paid: 50000, status: 'In Progress', notes: 'DJ, choreo and acoustic band.' },
    ];
    for (const b of budgetItems) await dbService.budget.create(b);
  }

  // 7. Seed Notifications
  const notifCount = (await dbService.notifications.find()).length;
  if (notifCount === 0) {
    console.log('🔔 Seeding initial notifications...');
    const notifications = [
      { text: 'Nikhil & Ritu Sharma updated RSVP status to: YES', type: 'rsvp', read: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
      { text: 'Sophia completed task: Order Midnight Navy Tuxedos & Rose Gowns', type: 'task', read: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
      { text: 'Upcoming task deadline: Finalize Champagne Gold Decor is due in 3 days!', type: 'deadline', read: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
      { text: 'Vendor Payment of ₹8,50,000 to Royal Palace Grounds is fully paid.', type: 'payment', read: true, createdAt: new Date(Date.now() - 172800000).toISOString() },
    ];
    for (const n of notifications) await dbService.notifications.create(n);
  }

  console.log('🌱 Seed checks finished successfully!');
}
