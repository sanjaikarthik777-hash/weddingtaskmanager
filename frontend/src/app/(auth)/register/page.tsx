'use client';
import { API_URL } from '@/lib/api/config';


import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, User, Mail, Lock, Heart, Calendar, IndianRupee, AlertCircle } from 'lucide-react';
import CinematicBackground from '../../../components/CinematicBackground';

export default function RegisterPage() {
  const router = useRouter();
  
  // Registration States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('couple');
  const [weddingDate, setWeddingDate] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('2000000');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          weddingDate,
          budgetLimit: Number(budgetLimit) || 2000000,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('everafter-token', data.token);
        localStorage.setItem('everafter-user', JSON.stringify(data.user));
        router.push('/dashboard');
      } else {
        const err = await res.json();
        setErrorMsg(err.error || 'Failed to register.');
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Auth server offline. Registering mock user locally...');
      
      const mockUser = {
        id: 'mock-reg-user',
        name: name || 'Sophia & Julian',
        email,
        role,
        theme: 'rose_gold',
        currency: 'INR',
        weddingDate: weddingDate || '2026-09-12',
        budgetLimit: Number(budgetLimit) || 2000000
      };
      localStorage.setItem('everafter-token', 'mock-token');
      localStorage.setItem('everafter-user', JSON.stringify(mockUser));
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />

      <div className="w-full max-w-lg z-10 glass rounded-3xl p-6 sm:p-8 shadow-2xl border border-[var(--border-color)] relative overflow-hidden my-12">
        
        {/* Soft sparkles background */}
        <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#D4AF37]/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-12 -left-12 w-28 h-28 bg-[#B76E79]/10 rounded-full blur-xl"></div>

        <div className="flex flex-col items-center gap-2 text-center mb-6">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#B76E79] to-[#D4AF37] flex items-center justify-center shadow-md">
            <Heart className="h-5 w-5 text-white fill-current" />
          </div>
          <h2 className="text-2xl font-display font-semibold mt-2 bg-gradient-to-r from-[var(--primary-accent)] to-[#D4AF37] bg-clip-text text-transparent">
            Create Wedding Workspace
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">Begin your wedding journey collaboratively</p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 font-medium mb-4 animate-shake">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sophia & Julian"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border-color)] bg-white/20 focus:bg-white/50 dark:bg-black/20 dark:focus:bg-black/50 text-xs focus:ring-1 focus:ring-[var(--primary-accent)] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sophia@example.com"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border-color)] bg-white/20 focus:bg-white/50 dark:bg-black/20 dark:focus:bg-black/50 text-xs focus:ring-1 focus:ring-[var(--primary-accent)] focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border-color)] bg-white/20 focus:bg-white/50 dark:bg-black/20 dark:focus:bg-black/50 text-xs focus:ring-1 focus:ring-[var(--primary-accent)] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Your Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-color)] bg-white/20 focus:bg-white/50 dark:bg-black/20 dark:focus:bg-black/50 text-xs focus:ring-1 focus:ring-[var(--primary-accent)] focus:outline-none transition-all"
              >
                <option value="couple">Couple (Bride & Groom)</option>
                <option value="planner">Wedding Planner</option>
                <option value="family">Family Member</option>
                <option value="vendor">Vendor Representative</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Wedding Date</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  type="date"
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border-color)] bg-white/20 focus:bg-white/50 dark:bg-black/20 dark:focus:bg-black/50 text-xs focus:ring-1 focus:ring-[var(--primary-accent)] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Budget Limit (₹)</label>
              <div className="relative">
                <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  type="number"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(e.target.value)}
                  placeholder="2000000"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border-color)] bg-white/20 focus:bg-white/50 dark:bg-black/20 dark:focus:bg-black/50 text-xs focus:ring-1 focus:ring-[var(--primary-accent)] focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] hover:scale-[1.01] text-white font-semibold text-xs shadow-lg shadow-[#B76E79]/20 hover:shadow-[#B76E79]/35 cursor-pointer transition-all mt-6"
          >
            {loading ? 'Setting up Workspace...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--text-secondary)] mt-8">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[var(--primary-accent)] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
