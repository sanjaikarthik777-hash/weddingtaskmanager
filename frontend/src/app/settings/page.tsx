'use client';
import { API_URL } from '@/lib/api/config';


import React, { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import { useTheme } from '../../context/ThemeContext';
import { 
  Settings, 
  User, 
  Palette, 
  DollarSign, 
  Bell, 
  ShieldAlert, 
  Save, 
  Sparkles, 
  CheckCircle2,
  Calendar
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  // User states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('couple');
  const [weddingDate, setWeddingDate] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('2000000');
  const [currency, setCurrency] = useState('INR');

  // Form states
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const localUser = localStorage.getItem('everafter-user');
    if (localUser) {
      const u = JSON.parse(localUser);
      setName(u.name || '');
      setEmail(u.email || '');
      setRole(u.role || 'couple');
      setWeddingDate(u.weddingDate || '');
      setBudgetLimit(u.budgetLimit?.toString() || '2000000');
      setCurrency(u.currency || 'INR');
    }
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');

    const token = localStorage.getItem('everafter-token');
    const localUser = localStorage.getItem('everafter-user');
    
    const payload = {
      name,
      email,
      role,
      weddingDate,
      budgetLimit: Number(budgetLimit) || 2000000,
      currency,
      theme,
    };

    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        if (localUser) {
          const parsed = JSON.parse(localUser);
          const updated = { ...parsed, ...payload };
          localStorage.setItem('everafter-user', JSON.stringify(updated));
        }
        setSuccessMsg('Settings updated successfully!');
        confetti({ particleCount: 50, spread: 45 });
      }
    } catch (e) {
      // Local Mock fallback
      if (localUser) {
        const parsed = JSON.parse(localUser);
        const updated = { ...parsed, ...payload };
        localStorage.setItem('everafter-user', JSON.stringify(updated));
      }
      setSuccessMsg('Settings updated locally (Mock Mode)!');
      confetti({ particleCount: 40, spread: 40 });
    } finally {
      setLoading(false);
    }
  };

  const themes = [
    { id: 'rose_gold', label: 'Rose Gold', desc: 'Blush pink hues and gold boundaries.', color: '#B76E79' },
    { id: 'champagne', label: 'Champagne Gold', desc: 'Champagne sand tones and royal outlines.', color: '#D4AF37' },
    { id: 'royal_navy', label: 'Royal Navy', desc: 'Deep navy fields and sparkling gold stars.', color: '#0F172A' },
    { id: 'luxury_light', label: 'Luxury Light', desc: 'Clean white sheets and high premium contrast.', color: '#FAFAFA' },
    { id: 'luxury_dark', label: 'Luxury Dark', desc: 'Obsidian sheets, sleek glassmorphism.', color: '#0A0A0C' },
    { id: 'glass', label: 'Glass Theme', desc: 'Frosted overlays and blurred ambient bubbles.', color: 'rgba(255, 255, 255, 0.4)' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />
      <Navigation />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-6 sm:space-y-8">
        
        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#B76E79] to-[#D4AF37] flex items-center justify-center text-white shadow-md animate-float">
            <Settings className="h-5.5 w-5.5" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-semibold">Workspace Settings</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Customize wedding profiles, currencies, currencies limits, and theme styles</p>
          </div>
        </div>

        {/* Success Banner */}
        {successMsg && (
          <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-600 font-semibold animate-fade-in">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-6">
          
          {/* Section 1: Profile Details */}
          <div className="glass rounded-3xl p-6 border border-[var(--border-color)] space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2 border-b border-[var(--border-color)] pb-3 mb-1">
              <User className="h-4 w-4 text-[var(--primary-accent)]" />
              <span>Wedding Profile</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Name Label</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Role Privilege</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                >
                  <option value="couple">Couple (Bride & Groom)</option>
                  <option value="planner">Wedding Planner</option>
                  <option value="family">Family Member</option>
                  <option value="vendor">Vendor Representative</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Wedding Vow Date</label>
                <input
                  type="date"
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Budget Limit (INR)</label>
                <input
                  type="number"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none font-sans"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Themes selection */}
          <div className="glass rounded-3xl p-6 border border-[var(--border-color)] space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2 border-b border-[var(--border-color)] pb-3 mb-1">
              <Palette className="h-4 w-4 text-[var(--primary-accent)]" />
              <span>Theme Aesthetics</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {themes.map((t) => (
                <div
                  key={t.id}
                  onClick={() => setTheme(t.id as any)}
                  className={`p-4 rounded-2xl border cursor-pointer flex gap-3.5 items-center transition-all ${
                    theme === t.id 
                      ? 'border-[var(--primary-accent)] bg-[rgba(var(--primary-accent-rgb),0.04)] shadow-md scale-[1.01]' 
                      : 'border-[var(--border-color)] bg-white/10 dark:bg-black/10 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                  }`}
                >
                  <div 
                    className="w-10 h-10 rounded-full border border-white/20 shrink-0 shadow-inner flex items-center justify-center text-white" 
                    style={{ backgroundColor: t.color }}
                  >
                    {theme === t.id && <Sparkles className="h-5 w-5 text-white fill-current" />}
                  </div>
                  <div className="flex-grow text-xs">
                    <span className="font-bold block text-[var(--text-primary)]">{t.label}</span>
                    <span className="text-[10px] text-[var(--text-secondary)] leading-relaxed mt-0.5 block">{t.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Preferences / Currency settings */}
          <div className="glass rounded-3xl p-6 border border-[var(--border-color)] space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2 border-b border-[var(--border-color)] pb-3 mb-1">
              <DollarSign className="h-4 w-4 text-[var(--primary-accent)]" />
              <span>System Preferences</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Currency Symbol</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                >
                  <option value="INR">INR (₹) Indian Rupee</option>
                  <option value="USD">USD ($) US Dollar</option>
                  <option value="EUR">EUR (€) Euro</option>
                  <option value="GBP">GBP (£) British Pound</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Notification channels</label>
                <div className="flex gap-4 h-11 items-center">
                  <label className="flex items-center gap-1.5 font-medium cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-[var(--primary-accent)] focus:ring-[var(--primary-accent)]" />
                    <span>Browser popups</span>
                  </label>
                  <label className="flex items-center gap-1.5 font-medium cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-[var(--primary-accent)] focus:ring-[var(--primary-accent)]" />
                    <span>Email digests</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white font-semibold rounded-2xl flex items-center gap-2 shadow-lg shadow-[#B76E79]/20 hover:shadow-[#B76E79]/35 cursor-pointer hover:scale-[1.01] transition-all"
            >
              <Save className="h-4.5 w-4.5" />
              <span>{loading ? 'Saving preferences...' : 'Save Settings'}</span>
            </button>
          </div>

        </form>
      </main>
    </div>
  );
}
