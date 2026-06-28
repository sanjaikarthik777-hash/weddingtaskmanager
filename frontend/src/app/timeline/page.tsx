'use client';
import { API_URL } from '@/lib/api/config';


import React, { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import { 
  GitCommit, 
  Check, 
  Clock, 
  MapPin, 
  Calendar, 
  AlertCircle,
  HelpCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';

interface Milestone {
  id: string;
  phaseName: string;
  status: string;
  progress: number;
  date: string;
  notes: string;
  checklist?: { id: string; text: string; completed: boolean }[];
}

export default function TimelineJourneyPage() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>('m1'); // keep first expanded initially

  // Edit states
  const [editNotes, setEditNotes] = useState('');
  const [editDate, setEditDate] = useState('');
  const [isEditingId, setIsEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchTimeline();
  }, []);

  const fetchTimeline = async () => {
    const token = localStorage.getItem('everafter-token');
    try {
      const res = await fetch(`${API_URL}/timeline`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMilestones(data);
      }
    } catch (e) {
      console.error(e);
      // Fallback mock timeline
      const mockStr = localStorage.getItem('everafter-mock-timeline');
      if (mockStr) {
        setMilestones(JSON.parse(mockStr));
      } else {
        const defaultMock = [
          { id: 'm1', phaseName: 'Engagement', status: 'Completed', progress: 100, date: '2025-10-15', notes: 'Announced to family, ring ceremony at Glass House.', checklist: [{ id: 'mc-1', text: 'Select ring sets', completed: true }, { id: 'mc-2', text: 'Gather families', completed: true }] },
          { id: 'm2', phaseName: 'Venue Booking', status: 'Completed', progress: 100, date: '2025-12-01', notes: 'Royal Palace Grounds booked for Ceremony.', checklist: [{ id: 'mc-3', text: 'Compare venues', completed: true }, { id: 'mc-4', text: 'Pay deposit token', completed: true }] },
          { id: 'm3', phaseName: 'Shopping', status: 'In Progress', progress: 50, date: '2026-03-10', notes: 'Bridal Couture fittings in progress. Groom suits tailor is booked.', checklist: [{ id: 'mc-5', text: 'Bridal Lehenga fitting 1', completed: true }, { id: 'mc-6', text: 'Groom outfit fitting 1', completed: false }] },
          { id: 'm4', phaseName: 'Invitation', status: 'In Progress', progress: 0, date: '2026-05-01', notes: 'Design locked. Pre-printed card layouts.', checklist: [{ id: 'mc-7', text: 'Design invite page', completed: false }, { id: 'mc-8', text: 'Send test email', completed: false }] },
          { id: 'm5', phaseName: 'Pre Wedding Shoot', status: 'Pending', progress: 0, date: '2026-06-15', notes: 'Locations: Udaipur and dunes.', checklist: [{ id: 'mc-9', text: 'Select photographer', completed: false }] },
          { id: 'm6', phaseName: 'Mehendi & Haldi', status: 'Pending', progress: 0, date: '2026-09-10', notes: 'Rose garden yellow setups.', checklist: [{ id: 'mc-10', text: 'Order marigold garlands', completed: false }] },
          { id: 'm7', phaseName: 'Sangeet', status: 'Pending', progress: 0, date: '2026-09-11', notes: 'Cocktail menu and dance prep.', checklist: [{ id: 'mc-11', text: 'Practice family dance', completed: false }] },
          { id: 'm8', phaseName: 'Wedding & Reception', status: 'Pending', progress: 0, date: '2026-09-12', notes: 'Exchange vows, champagne toast.', checklist: [{ id: 'mc-12', text: 'Confirm schedule list', completed: false }] },
          { id: 'm9', phaseName: 'Honeymoon', status: 'Pending', progress: 0, date: '2026-09-20', notes: 'Amalfi coast Italy bookings.', checklist: [{ id: 'mc-13', text: 'Book flights', completed: false }] }
        ];
        localStorage.setItem('everafter-mock-timeline', JSON.stringify(defaultMock));
        setMilestones(defaultMock);
      }
    }
  };

  const handleUpdateMilestone = async (id: string, checklistUpdates?: any[]) => {
    const token = localStorage.getItem('everafter-token');
    const milestone = milestones.find(m => m.id === id);
    if (!milestone) return;

    const payload: any = {
      notes: isEditingId === id ? editNotes : milestone.notes,
      date: isEditingId === id ? editDate : milestone.date,
    };

    if (checklistUpdates) {
      payload.checklist = checklistUpdates;
    }

    try {
      const res = await fetch(`${API_URL}/timeline/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsEditingId(null);
        fetchTimeline();
      }
    } catch (e) {
      const mockStr = localStorage.getItem('everafter-mock-timeline') || '[]';
      const existing = JSON.parse(mockStr);
      
      const updated = existing.map((m: any) => {
        if (m.id === id) {
          const list = checklistUpdates || m.checklist || [];
          const completed = list.filter((c: any) => c.completed).length;
          const pct = list.length > 0 ? Math.round((completed / list.length) * 100) : 0;
          return {
            ...m,
            ...payload,
            checklist: list,
            progress: pct,
            status: pct === 100 ? 'Completed' : pct > 0 ? 'In Progress' : 'Pending'
          };
        }
        return m;
      });
      
      localStorage.setItem('everafter-mock-timeline', JSON.stringify(updated));
      setIsEditingId(null);
      fetchTimeline();
    }
  };

  const toggleChecklistItem = (milestone: Milestone, index: number) => {
    const list = [...(milestone.checklist || [])];
    list[index].completed = !list[index].completed;
    handleUpdateMilestone(milestone.id, list);
  };

  const startEditing = (m: Milestone) => {
    setIsEditingId(m.id);
    setEditNotes(m.notes);
    setEditDate(m.date || '');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />
      <Navigation />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-6 sm:space-y-8">
        
        {/* Title */}
        <div>
          <h1 className="text-3xl font-display font-semibold">Wedding Journey Timeline</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Explore key milestones from your proposal to the honeymoon flight</p>
        </div>

        {/* Milestone Vertical Journey Timeline */}
        <section className="relative pl-6 md:pl-10 space-y-8 py-4 border-l-2 border-[var(--border-color)]">
          {milestones.map((m, index) => {
            const isExpanded = expandedId === m.id;
            const isCompleted = m.status === 'Completed';
            const isInProgress = m.status === 'In Progress';
            
            return (
              <div key={m.id} className="relative">
                
                {/* Visual marker dot */}
                <div className={`absolute -left-[31px] md:-left-[47px] top-1 h-5 w-5 rounded-full flex items-center justify-center border shadow-md transition-all ${
                  isCompleted 
                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                    : isInProgress
                      ? 'bg-[var(--primary-accent)] border-[var(--primary-accent)] text-white animate-pulse'
                      : 'bg-white dark:bg-zinc-800 border-[var(--border-color)] text-[var(--text-secondary)]'
                }`}>
                  <GitCommit className="h-3 w-3" />
                </div>

                {/* Milestone box content */}
                <div className="glass rounded-3xl p-5 border border-[var(--border-color)] flex flex-col gap-3 transition-all hover:shadow-md">
                  
                  {/* Summary bar */}
                  <div className="flex justify-between items-center cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : m.id)}>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-sans font-bold text-[var(--text-secondary)] opacity-60">Phase 0{index + 1}</span>
                      <h3 className="text-sm font-display font-semibold text-[var(--text-primary)]">{m.phaseName}</h3>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        isCompleted 
                          ? 'bg-emerald-500/10 text-emerald-500' 
                          : isInProgress 
                            ? 'bg-[var(--primary-accent)]/10 text-[var(--primary-accent)]' 
                            : 'bg-black/5 text-[var(--text-secondary)]'
                      }`}>
                        {m.progress}%
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-semibold font-sans">{m.date ? new Date(m.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No Date Set'}</span>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </div>

                  {/* Expanded detail space */}
                  {isExpanded && (
                    <div className="space-y-4 pt-4 border-t border-[var(--border-color)] animate-fade-in text-xs">
                      
                      {isEditingId === m.id ? (
                        /* Editing form details */
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] font-semibold uppercase text-[var(--text-secondary)]">Milestone Date</label>
                              <input
                                type="date"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-semibold uppercase text-[var(--text-secondary)]">Status Details</label>
                              <p className="font-medium h-10 flex items-center">{m.status}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[9px] font-semibold uppercase text-[var(--text-secondary)]">Private Notes</label>
                            <textarea
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              className="w-full h-20 p-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none resize-none"
                            />
                          </div>

                          <div className="flex gap-2 justify-end">
                            <button 
                              onClick={() => setIsEditingId(null)}
                              className="px-4 py-2 border border-[var(--border-color)] rounded-xl font-semibold hover:bg-black/5 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={() => handleUpdateMilestone(m.id)}
                              className="px-4 py-2 bg-[var(--primary-accent)] text-white rounded-xl font-semibold shadow-md cursor-pointer"
                            >
                              Save Changes
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Text details view */
                        <div className="space-y-4">
                          <div>
                            <span className="text-[9px] uppercase text-[var(--text-secondary)] tracking-wider">Milestone Notes & Locations</span>
                            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">{m.notes || 'No notes added yet. Double click or click update to write planning notes.'}</p>
                          </div>

                          {/* Sub Checklist tracking */}
                          {m.checklist && m.checklist.length > 0 && (
                            <div className="space-y-2">
                              <span className="text-[9px] uppercase text-[var(--text-secondary)] tracking-wider block">Milestone Checklist ({m.checklist.filter(c=>c.completed).length}/{m.checklist.length})</span>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {m.checklist.map((item, idx) => (
                                  <div 
                                    key={item.id}
                                    onClick={() => toggleChecklistItem(m, idx)}
                                    className="flex items-center gap-2.5 p-2 rounded-xl border border-[var(--border-color)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-all"
                                  >
                                    <div className={`h-4.5 w-4.5 rounded-md border flex items-center justify-center ${
                                      item.completed 
                                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                                        : 'border-[var(--border-color)] bg-white/10 dark:bg-black/10'
                                    }`}>
                                      {item.completed && <Check className="h-3 w-3" />}
                                    </div>
                                    <span className={`text-[10px] ${item.completed ? 'line-through text-[var(--text-secondary)] opacity-70' : 'font-medium'}`}>
                                      {item.text}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2 justify-end pt-3 border-t border-[var(--border-color)]">
                            <button 
                              onClick={() => startEditing(m)}
                              className="px-4 py-2 rounded-xl bg-[rgba(var(--primary-accent-rgb),0.05)] hover:bg-[rgba(var(--primary-accent-rgb),0.1)] text-[var(--primary-accent)] font-semibold cursor-pointer"
                            >
                              Update Milestone details
                            </button>
                          </div>
                        </div>
                      )}

                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </section>

      </main>
    </div>
  );
}
