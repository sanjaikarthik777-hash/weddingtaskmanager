'use client';
import { API_URL } from '@/lib/api/config';


import React, { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import { 
  Cpu, 
  Send, 
  Sparkles, 
  Check, 
  Calendar, 
  IndianRupee, 
  Layers,
  ArrowRight,
  Lightbulb
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRouter } from 'next/navigation';

export default function AIAssistantPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [generatedPlan, setGeneratedPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  
  // Tab control for reviewing the plan
  const [activeTab, setActiveTab] = useState<'response' | 'tasks' | 'budget' | 'timeline'>('response');

  const suggestions = [
    'Plan a traditional wedding for 400 guests under ₹15 Lakhs.',
    'Plan a sunset beach wedding for 150 guests under ₹25 Lakhs.',
    'Plan a modern minimalist city wedding under ₹10 Lakhs.'
  ];

  const handleAskAI = async (text: string) => {
    setLoading(true);
    setResponse('');
    setGeneratedPlan(null);
    setActiveTab('response');

    try {
      const token = localStorage.getItem('everafter-token');
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: text })
      });
      if (res.ok) {
        const data = await res.json();
        setResponse(data.response);
        setGeneratedPlan(data.plan);
      }
    } catch (e) {
      console.error(e);
      // Fallback local mockup planner logic in frontend if server offline
      setTimeout(() => {
        setResponse(`✨ Offline fallback: I have generated a mock premium theme plan for "${text}".\n\nIt features a set of 5 budget categories totaling ₹15 Lakhs, 5 vertical milestone phases, and 4 custom tasks. Click "Apply Plan" to update your mock database!`);
        
        // Mock payload structure
        const mockPlan = {
          meta: { budgetLimit: 1500000, theme: 'champagne', themeName: 'Royal Gold Traditional', guestCount: 300 },
          budget: [
            { category: 'Venue', estimated: 500000, actual: 0, paid: 0, status: 'Pending', notes: 'Palace booking estimate' },
            { category: 'Catering', estimated: 450000, actual: 0, paid: 0, status: 'Pending', notes: '300 guest buffet estimate' }
          ],
          timeline: [
            { id: 'm-ai-1', phaseName: 'Venue Booking', date: '2026-08-10', status: 'Planning', progress: 0, notes: 'Confirm palace grounds deposit.' },
            { id: 'm-ai-2', phaseName: 'The Wedding Day', date: '2026-09-12', status: 'Pending', progress: 0, notes: 'Seeding big day.' }
          ],
          tasks: [
            {
              name: 'Confirm Catering Buffet Menu Tasting',
              description: 'Select traditional dessert bar items.',
              category: 'Catering',
              priority: 'High',
              status: 'Planning',
              dueDate: '2026-08-12',
              weddingPhase: 'Venue Booking',
              assignedMember: 'Sophia',
              budget: 450000,
              checklist: [{ id: 'cl-1', text: 'Book tasting slot', completed: false }],
              progress: 0,
              tags: ['catering'],
              colorLabel: '#D4AF37'
            }
          ]
        };
        setGeneratedPlan(mockPlan);
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPlan = async () => {
    if (!generatedPlan) return;
    setApplying(true);

    try {
      const token = localStorage.getItem('everafter-token');
      const res = await fetch(`${API_URL}/ai/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ plan: generatedPlan })
      });
      if (res.ok) {
        // Trigger celebratory confetti!
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
        
        // Save theme in local state
        const localUser = localStorage.getItem('everafter-user');
        if (localUser) {
          const parsed = JSON.parse(localUser);
          parsed.theme = generatedPlan.meta.theme;
          parsed.budgetLimit = generatedPlan.meta.budgetLimit;
          localStorage.setItem('everafter-user', JSON.stringify(parsed));
          // Trigger a quick theme reload visually
          document.body.setAttribute('data-theme', generatedPlan.meta.theme);
        }

        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      }
    } catch (e) {
      // Local storage overwrite for offline mock
      localStorage.setItem('everafter-mock-budget', JSON.stringify(generatedPlan.budget));
      localStorage.setItem('everafter-mock-timeline', JSON.stringify(generatedPlan.timeline));
      localStorage.setItem('everafter-mock-tasks', JSON.stringify(generatedPlan.tasks));
      
      const localUser = localStorage.getItem('everafter-user');
      if (localUser) {
        const parsed = JSON.parse(localUser);
        parsed.theme = generatedPlan.meta.theme;
        parsed.budgetLimit = generatedPlan.meta.budgetLimit;
        localStorage.setItem('everafter-user', JSON.stringify(parsed));
        document.body.setAttribute('data-theme', generatedPlan.meta.theme);
      }

      confetti({ particleCount: 100, spread: 70 });
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />
      <Navigation />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-6 sm:space-y-8">
        
        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#B76E79] to-[#D4AF37] flex items-center justify-center text-white shadow-md animate-float">
            <Cpu className="h-5.5 w-5.5" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-semibold">AI Wedding Planner</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Let our artificial intelligence design custom task checklists, budgets, and timelines</p>
          </div>
        </div>

        {/* Messaging console */}
        <section className="glass rounded-3xl p-6 border border-[var(--border-color)] flex flex-col gap-5">
          <div className="flex gap-2 items-center text-xs text-[var(--text-secondary)]">
            <Lightbulb className="h-4.5 w-4.5 text-[#D4AF37]" />
            <span>Click any suggested prompt below or type your custom constraints:</span>
          </div>

          {/* Suggestions grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => { setPrompt(s); handleAskAI(s); }}
                className="p-3 text-left border border-[var(--border-color)] rounded-xl hover:bg-[rgba(var(--primary-accent-rgb),0.05)] hover:border-[var(--primary-accent)] cursor-pointer text-[10px] leading-relaxed font-medium transition-all"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Prompt search bar */}
          <div className="flex gap-2 border border-[var(--border-color)] rounded-2xl p-1.5 bg-white/20 dark:bg-black/20 focus-within:ring-1 focus-within:ring-[var(--primary-accent)] transition-all">
            <input
              type="text"
              placeholder="e.g. Plan a modern chic wedding for 200 guests under ₹30 Lakhs with an emerald theme."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="flex-grow px-3 bg-transparent text-xs outline-none border-none py-2"
            />
            <button
              onClick={() => handleAskAI(prompt)}
              disabled={loading || !prompt.trim()}
              className="px-5 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white flex items-center justify-center gap-1.5 cursor-pointer text-xs font-semibold hover:scale-[1.01] active:scale-[0.98] transition-all disabled:opacity-55"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Generate</span>
            </button>
          </div>
        </section>

        {/* AI Results Display panel */}
        {(loading || response || generatedPlan) && (
          <section className="glass rounded-3xl p-6 border border-[var(--border-color)] flex flex-col gap-5">
            
            {/* Tabs selector */}
            <div className="flex border-b border-[var(--border-color)] pb-1.5 text-xs font-semibold gap-4">
              <button 
                onClick={() => setActiveTab('response')}
                className={`pb-2.5 relative cursor-pointer ${activeTab === 'response' ? 'text-[var(--primary-accent)] font-bold' : 'text-[var(--text-secondary)]'}`}
              >
                <span>AI Recommendation</span>
                {activeTab === 'response' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary-accent)]"></span>}
              </button>
              {generatedPlan && (
                <>
                  <button 
                    onClick={() => setActiveTab('tasks')}
                    className={`pb-2.5 relative cursor-pointer ${activeTab === 'tasks' ? 'text-[var(--primary-accent)] font-bold' : 'text-[var(--text-secondary)]'}`}
                  >
                    <span>Tasks ({generatedPlan.tasks.length})</span>
                    {activeTab === 'tasks' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary-accent)]"></span>}
                  </button>
                  <button 
                    onClick={() => setActiveTab('budget')}
                    className={`pb-2.5 relative cursor-pointer ${activeTab === 'budget' ? 'text-[var(--primary-accent)] font-bold' : 'text-[var(--text-secondary)]'}`}
                  >
                    <span>Budget Allocation</span>
                    {activeTab === 'budget' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary-accent)]"></span>}
                  </button>
                  <button 
                    onClick={() => setActiveTab('timeline')}
                    className={`pb-2.5 relative cursor-pointer ${activeTab === 'timeline' ? 'text-[var(--primary-accent)] font-bold' : 'text-[var(--text-secondary)]'}`}
                  >
                    <span>Timeline ({generatedPlan.timeline.length})</span>
                    {activeTab === 'timeline' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary-accent)]"></span>}
                  </button>
                </>
              )}
            </div>

            {/* Tab Contents */}
            <div className="min-h-[200px] text-xs leading-relaxed">
              
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="h-8 w-8 rounded-full border-2 border-t-transparent border-[var(--primary-accent)] animate-spin"></div>
                  <p className="text-[10px] text-[var(--text-secondary)] tracking-wider">AI Wedding Assistant is plotting budget allocations & checks...</p>
                </div>
              ) : activeTab === 'response' ? (
                <p className="whitespace-pre-line text-[var(--text-primary)]">{response}</p>
              ) : activeTab === 'tasks' ? (
                /* Generated Tasks list */
                <div className="space-y-3">
                  {generatedPlan.tasks.map((task: any, idx: number) => (
                    <div key={idx} className="p-3 bg-black/5 dark:bg-white/5 rounded-2xl border border-[var(--border-color)]">
                      <div className="flex justify-between items-start mb-1.5">
                        <span className="font-semibold text-xs text-[var(--text-primary)]">{task.name}</span>
                        <span className="text-[9px] uppercase font-bold text-[var(--primary-accent)]">{task.category}</span>
                      </div>
                      <p className="text-[10px] text-[var(--text-secondary)]">{task.description}</p>
                      <div className="flex gap-4 mt-2 text-[9px] text-[var(--text-secondary)] border-t border-black/5 dark:border-white/5 pt-1.5">
                        <span>Due: {task.dueDate}</span>
                        <span>Assignee: {task.assignedMember}</span>
                        <span>Cost: ₹{task.budget.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : activeTab === 'budget' ? (
                /* Generated Budget entries */
                <div className="space-y-2">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[var(--border-color)] text-[var(--text-secondary)] uppercase text-[9px] font-semibold">
                        <th className="py-2 px-3">Category</th>
                        <th className="py-2 px-3">Estimated Allocations</th>
                        <th className="py-2 px-3">Purpose / Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedPlan.budget.map((b: any, idx: number) => (
                        <tr key={idx} className="border-b border-[var(--border-color)]">
                          <td className="py-2 px-3 font-bold">{b.category}</td>
                          <td className="py-2 px-3 font-semibold text-indigo-500 font-sans">₹{b.estimated.toLocaleString()}</td>
                          <td className="py-2 px-3 text-[10px] text-[var(--text-secondary)]">{b.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : activeTab === 'timeline' ? (
                /* Generated Timeline checkpoints */
                <div className="space-y-3">
                  {generatedPlan.timeline.map((m: any, idx: number) => (
                    <div key={idx} className="p-3 bg-black/5 dark:bg-white/5 rounded-2xl flex gap-3.5 items-center">
                      <div className="h-8 w-8 rounded-full bg-[rgba(var(--primary-accent-rgb),0.1)] flex items-center justify-center text-[var(--primary-accent)] shrink-0 font-bold font-sans">
                        0{idx + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between font-semibold">
                          <span>{m.phaseName}</span>
                          <span className="font-sans text-[10px] text-[var(--text-secondary)]">{m.date}</span>
                        </div>
                        <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">{m.notes}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

            </div>

            {/* Load blueprint buttons */}
            {generatedPlan && !loading && (
              <div className="flex justify-end pt-4 border-t border-[var(--border-color)] gap-3">
                <button
                  onClick={handleApplyPlan}
                  disabled={applying}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white font-semibold text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{applying ? 'Applying Workspace...' : 'Apply Plan to Dashboard'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

          </section>
        )}

      </main>
    </div>
  );
}
