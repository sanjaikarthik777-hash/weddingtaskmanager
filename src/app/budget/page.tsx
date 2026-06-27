'use client';

import React, { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import { 
  IndianRupee, 
  Plus, 
  Trash, 
  Check, 
  X, 
  TrendingUp, 
  Sparkles, 
  Info,
  Calendar,
  Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis 
} from 'recharts';

interface BudgetEntry {
  id: string;
  category: string;
  estimated: number;
  actual: number;
  paid: number;
  status: string;
  notes: string;
}

const CATEGORIES = [
  'Venue', 'Catering', 'Decoration', 'Photography', 'Shopping', 'Invitations', 'Entertainment', 'Others'
];

export default function BudgetPlannerPage() {
  const [budgetLimit, setBudgetLimit] = useState(2500000);
  const [budgetItems, setBudgetItems] = useState<BudgetEntry[]>([]);
  const [totals, setTotals] = useState({ estimated: 0, actual: 0, paid: 0, remaining: 2500000, pending: 0 });

  // Add Item Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [itemCategory, setItemCategory] = useState('Decoration');
  const [itemEstimated, setItemEstimated] = useState('');
  const [itemActual, setItemActual] = useState('');
  const [itemPaid, setItemPaid] = useState('');
  const [itemNotes, setItemNotes] = useState('');

  useEffect(() => {
    fetchBudgetData();
  }, []);

  const fetchBudgetData = async () => {
    const token = localStorage.getItem('everafter-token');
    const localUser = localStorage.getItem('everafter-user');
    
    if (localUser) {
      const u = JSON.parse(localUser);
      setBudgetLimit(u.budgetLimit || 2000000);
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const res = await fetch('http://localhost:5000/api/budget', { headers });
      if (res.ok) {
        const data = await res.json();
        setBudgetItems(data);
        recalculateTotals(data, localUser ? JSON.parse(localUser).budgetLimit : 2500000);
      }
    } catch (e) {
      console.error(e);
      // Fallback local storage mock
      const mockString = localStorage.getItem('everafter-mock-budget');
      if (mockString) {
        const data = JSON.parse(mockString);
        setBudgetItems(data);
        recalculateTotals(data, localUser ? JSON.parse(localUser).budgetLimit : 2500000);
      } else {
        const defaultMock = [
          { id: 'b-1', category: 'Venue', estimated: 900000, actual: 850000, paid: 850000, status: 'Completed', notes: 'Palace Ballroom deposit paid.' },
          { id: 'b-2', category: 'Catering', estimated: 750000, actual: 650000, paid: 200000, status: 'In Progress', notes: '400 plate contract.' },
          { id: 'b-3', category: 'Decoration', estimated: 250000, actual: 230000, paid: 100000, status: 'In Progress', notes: 'Rose Gold setup details.' }
        ];
        localStorage.setItem('everafter-mock-budget', JSON.stringify(defaultMock));
        setBudgetItems(defaultMock);
        recalculateTotals(defaultMock, localUser ? JSON.parse(localUser).budgetLimit : 2500000);
      }
    }
  };

  const recalculateTotals = (items: BudgetEntry[], limit: number) => {
    let estimated = 0;
    let actual = 0;
    let paid = 0;

    for (const item of items) {
      estimated += item.estimated || 0;
      actual += item.actual || 0;
      paid += item.paid || 0;
    }

    setTotals({
      estimated,
      actual,
      paid,
      remaining: Math.max(0, limit - actual),
      pending: Math.max(0, actual - paid),
    });
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('everafter-token');

    const payload = {
      category: itemCategory,
      estimated: Number(itemEstimated) || 0,
      actual: Number(itemActual) || 0,
      paid: Number(itemPaid) || 0,
      status: Number(itemPaid) >= Number(itemActual) ? 'Completed' : 'In Progress',
      notes: itemNotes
    };

    try {
      const res = await fetch('http://localhost:5000/api/budget', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setModalOpen(false);
        resetForm();
        fetchBudgetData();
      }
    } catch (e) {
      const mockString = localStorage.getItem('everafter-mock-budget') || '[]';
      const existing = JSON.parse(mockString);
      existing.push({
        id: 'mock-b-' + Date.now(),
        ...payload
      });
      localStorage.setItem('everafter-mock-budget', JSON.stringify(existing));
      setModalOpen(false);
      resetForm();
      fetchBudgetData();
    }
  };

  const handleDeleteItem = async (id: string) => {
    const token = localStorage.getItem('everafter-token');
    try {
      await fetch(`http://localhost:5000/api/budget/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBudgetData();
    } catch (e) {
      const existing = JSON.parse(localStorage.getItem('everafter-mock-budget') || '[]');
      const filtered = existing.filter((item: any) => item.id !== id);
      localStorage.setItem('everafter-mock-budget', JSON.stringify(filtered));
      fetchBudgetData();
    }
  };

  const handleUpdatePayments = async (item: BudgetEntry, action: 'pay-all' | 'pay-deposit') => {
    const token = localStorage.getItem('everafter-token');
    let updatedPaid = item.paid;
    if (action === 'pay-all') {
      updatedPaid = item.actual;
    } else if (action === 'pay-deposit') {
      updatedPaid = Math.round(item.actual * 0.3); // 30% deposit
    }

    try {
      await fetch(`http://localhost:5000/api/budget/${item.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          paid: updatedPaid,
          status: updatedPaid >= item.actual ? 'Completed' : 'In Progress'
        })
      });
      fetchBudgetData();
    } catch (e) {
      const existing = JSON.parse(localStorage.getItem('everafter-mock-budget') || '[]');
      const updated = existing.map((i: any) => i.id === item.id ? { ...i, paid: updatedPaid, status: updatedPaid >= i.actual ? 'Completed' : 'In Progress' } : i);
      localStorage.setItem('everafter-mock-budget', JSON.stringify(updated));
      fetchBudgetData();
    }
  };

  const resetForm = () => {
    setItemCategory('Decoration');
    setItemEstimated('');
    setItemActual('');
    setItemPaid('');
    setItemNotes('');
  };

  // Recharts Pie Data
  const pieData = budgetItems
    .filter(i => i.actual > 0)
    .map(i => ({ name: i.category, value: i.actual }));

  const COLORS = ['#B76E79', '#D4AF37', '#C8B6FF', '#2E8B57', '#0F172A', '#F8E8EE', '#A05963', '#EC4899'];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-6 sm:space-y-8">
        
        {/* Header Title */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-semibold">Wedding Budget Planner</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Track estimates, payments, and actual costs across categories</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md hover:scale-[1.01] transition-all cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Add Expense Category</span>
          </button>
        </section>

        {/* Stats Section */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          
          <div className="glass rounded-2xl p-4 border border-[var(--border-color)]">
            <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider block mb-1">Total Limit</span>
            <span className="text-xl font-bold font-sans text-[var(--text-primary)]">₹{(budgetLimit).toLocaleString()}</span>
            <div className="text-[10px] text-[var(--text-secondary)] mt-1">Configured limit</div>
          </div>

          <div className="glass rounded-2xl p-4 border border-[var(--border-color)]">
            <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider block mb-1">Estimated Spending</span>
            <span className="text-xl font-bold font-sans text-indigo-500">₹{totals.estimated.toLocaleString()}</span>
            <div className="text-[10px] text-[var(--text-secondary)] mt-1">Based on templates</div>
          </div>

          <div className="glass rounded-2xl p-4 border border-[var(--border-color)]">
            <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider block mb-1">Actual Booked</span>
            <span className="text-xl font-bold font-sans text-rose-500">₹{totals.actual.toLocaleString()}</span>
            <div className="text-[10px] text-[var(--text-secondary)] mt-1">
              {totals.actual > budgetLimit ? '⚠️ Over limit' : 'Under budget'}
            </div>
          </div>

          <div className="glass rounded-2xl p-4 border border-[var(--border-color)]">
            <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider block mb-1">Paid to Vendors</span>
            <span className="text-xl font-bold font-sans text-emerald-500">₹{totals.paid.toLocaleString()}</span>
            <div className="text-[10px] text-[var(--text-secondary)] mt-1">Settled payments</div>
          </div>

          <div className="glass rounded-2xl p-4 border border-[var(--border-color)] col-span-2 lg:col-span-1">
            <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider block mb-1">Pending Balance</span>
            <span className="text-xl font-bold font-sans text-amber-500">₹{totals.pending.toLocaleString()}</span>
            <div className="text-[10px] text-[var(--text-secondary)] mt-1">Due to vendors</div>
          </div>

        </section>

        {/* Charts & Graphs Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Estimated vs Actual stacked bar chart */}
          <div className="lg:col-span-2 glass rounded-3xl p-6 border border-[var(--border-color)]">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">Estimated vs Booked actuals</h3>
            <div className="h-80 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetItems.map(i => ({ name: i.category, Estimated: i.estimated, Actual: i.actual }))}>
                  <XAxis dataKey="name" stroke="var(--text-secondary)" opacity={0.6} tickLine={false} />
                  <YAxis stroke="var(--text-secondary)" opacity={0.6} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--glass-bg)', 
                      borderRadius: '16px', 
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      fontSize: '11px'
                    }} 
                  />
                  <Bar dataKey="Estimated" fill="#C8B6FF" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Actual" fill="#B76E79" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Actual category spending Pie Chart */}
          <div className="glass rounded-3xl p-6 border border-[var(--border-color)] flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">Actual Cost Shares</h3>
              <div className="h-60 w-full flex items-center justify-center text-xs">
                {pieData.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)] py-10">No items booked yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          background: 'var(--glass-bg)', 
                          borderRadius: '16px', 
                          border: '1px solid var(--border-color)',
                          color: 'var(--text-primary)',
                          fontSize: '11px'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[9px] mt-2">
              {pieData.map((entry, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="truncate max-w-[90px] font-semibold text-[var(--text-secondary)]">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>

        </section>

        {/* Expenses details breakdown list */}
        <section className="glass rounded-3xl p-6 border border-[var(--border-color)] overflow-hidden">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">Category Expenditures</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-[var(--text-secondary)] uppercase text-[10px] font-semibold">
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Estimated Limit</th>
                  <th className="py-3 px-4">Actual Cost</th>
                  <th className="py-3 px-4">Paid Amount</th>
                  <th className="py-3 px-4">Due Balance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4 text-right">Transactions</th>
                </tr>
              </thead>
              <tbody>
                {budgetItems.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-xs text-[var(--text-secondary)]">No expenses added.</td>
                  </tr>
                ) : (
                  budgetItems.map((item) => {
                    const due = Math.max(0, item.actual - item.paid);
                    return (
                      <tr key={item.id} className="border-b border-[var(--border-color)] hover:bg-black/[0.01] dark:hover:bg-white/[0.01]">
                        <td className="py-3.5 px-4 font-bold">{item.category}</td>
                        <td className="py-3.5 px-4 font-sans text-indigo-500">₹{item.estimated.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-sans text-rose-500">₹{item.actual.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-sans text-emerald-500">₹{item.paid.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-sans text-amber-500">₹{due.toLocaleString()}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            item.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                          }`}>{item.status}</span>
                        </td>
                        <td className="py-3.5 px-4 text-[10px] text-[var(--text-secondary)] max-w-xs truncate">{item.notes}</td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex gap-1.5 justify-end">
                            {due > 0 && (
                              <>
                                <button 
                                  onClick={() => handleUpdatePayments(item, 'pay-deposit')}
                                  className="px-2 py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 font-semibold text-[10px] cursor-pointer"
                                  title="Pay 30% Deposit"
                                >
                                  Deposit
                                </button>
                                <button 
                                  onClick={() => handleUpdatePayments(item, 'pay-all')}
                                  className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 font-semibold text-[10px] cursor-pointer"
                                  title="Clear Balance"
                                >
                                  Clear
                                </button>
                              </>
                            )}
                            <button 
                              onClick={() => handleDeleteItem(item.id)}
                              className="p-1 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                              title="Delete"
                            >
                              <Trash className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* Add Expense Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md glass-premium border border-[var(--border-color)] rounded-3xl p-6 shadow-2xl animate-fade-in text-xs">
            <h2 className="text-lg font-display font-semibold mb-4 bg-gradient-to-r from-[var(--primary-accent)] to-[#D4AF37] bg-clip-text text-transparent">
              Add Expense Category
            </h2>
            <form onSubmit={handleSaveItem} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Budget Category</label>
                <select
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Estimated (₹)</label>
                  <input
                    type="number"
                    required
                    value={itemEstimated}
                    onChange={(e) => setItemEstimated(e.target.value)}
                    placeholder="25000"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Actual (₹)</label>
                  <input
                    type="number"
                    required
                    value={itemActual}
                    onChange={(e) => setItemActual(e.target.value)}
                    placeholder="23000"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Paid (₹)</label>
                  <input
                    type="number"
                    required
                    value={itemPaid}
                    onChange={(e) => setItemPaid(e.target.value)}
                    placeholder="10000"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Notes / Booking Details</label>
                <textarea
                  value={itemNotes}
                  onChange={(e) => setItemNotes(e.target.value)}
                  placeholder="e.g. Deposit for lighting rig, 50% balance due one week before."
                  className="w-full h-20 p-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-[var(--border-color)]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[var(--border-color)] hover:bg-black/5 text-[var(--text-secondary)] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white font-semibold shadow-md cursor-pointer"
                >
                  Add Budget
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
