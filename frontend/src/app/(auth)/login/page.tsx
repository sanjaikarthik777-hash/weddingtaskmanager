'use client';
import { API_URL } from '@/lib/api/config';


import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, Mail, Lock, Heart, Chrome, Github, AlertCircle } from 'lucide-react';
import CinematicBackground from '../../../components/CinematicBackground';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('everafter-token', data.token);
        localStorage.setItem('everafter-user', JSON.stringify(data.user));
        router.push('/dashboard');
      } else {
        const err = await res.json();
        setErrorMsg(err.error || 'Invalid credentials.');
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Could not connect to authentication server. Try Explore Demo on the main page.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthMock = async (provider: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/oauth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          email: `${provider.toLowerCase()}User@everafterai.com`,
          name: `Julian & Sophia (${provider})`,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('everafter-token', data.token);
        localStorage.setItem('everafter-user', JSON.stringify(data.user));
        router.push('/dashboard');
      }
    } catch (e) {
      console.error(e);
      // Fallback local login if backend is dead
      const mockUser = {
        id: 'mock-oauth-user',
        name: `Julian & Sophia (${provider} Mock)`,
        email: `${provider.toLowerCase()}User@everafterai.com`,
        role: 'couple',
        theme: 'rose_gold',
        currency: 'INR',
        budgetLimit: 2000000
      };
      localStorage.setItem('everafter-token', 'mock-token');
      localStorage.setItem('everafter-user', JSON.stringify(mockUser));
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />

      <div className="w-full max-w-md z-10 glass rounded-3xl p-6 sm:p-8 shadow-2xl border border-[var(--border-color)] relative overflow-hidden">
        
        {/* Soft gold gradient circle */}
        <div className="absolute -top-12 -left-12 w-28 h-28 bg-[#D4AF37]/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-12 -right-12 w-28 h-28 bg-[#B76E79]/10 rounded-full blur-xl"></div>

        <div className="flex flex-col items-center gap-2 text-center mb-8">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#B76E79] to-[#D4AF37] flex items-center justify-center shadow-md">
            <Heart className="h-5 w-5 text-white fill-current" />
          </div>
          <h2 className="text-2xl font-display font-semibold mt-2 bg-gradient-to-r from-[var(--primary-accent)] to-[#D4AF37] bg-clip-text text-transparent">
            Welcome Back
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">Sign in to resume planning your special day</p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 font-medium mb-6 animate-shake">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Password</label>
              <Link href="/forgot-password" className="text-[10px] font-medium text-[var(--primary-accent)] hover:underline">
                Forgot password?
              </Link>
            </div>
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

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] hover:scale-[1.01] text-white font-semibold text-xs shadow-lg shadow-[#B76E79]/20 hover:shadow-[#B76E79]/35 cursor-pointer transition-all mt-6"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="relative flex py-5 items-center">
          <div className="flex-grow border-t border-[var(--border-color)]"></div>
          <span className="flex-shrink mx-4 text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">or continue with</span>
          <div className="flex-grow border-t border-[var(--border-color)]"></div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleOAuthMock('Google')}
            className="flex items-center justify-center gap-2 h-11 rounded-xl border border-[var(--border-color)] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold cursor-pointer transition-all"
          >
            <Chrome className="h-4 w-4 text-rose-500" />
            <span>Google</span>
          </button>
          <button
            onClick={() => handleOAuthMock('GitHub')}
            className="flex items-center justify-center gap-2 h-11 rounded-xl border border-[var(--border-color)] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold cursor-pointer transition-all"
          >
            <Github className="h-4 w-4 text-zinc-800 dark:text-zinc-200" />
            <span>GitHub</span>
          </button>
        </div>

        <p className="text-center text-xs text-[var(--text-secondary)] mt-8">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold text-[var(--primary-accent)] hover:underline">
            Register free
          </Link>
        </p>
      </div>
    </div>
  );
}
