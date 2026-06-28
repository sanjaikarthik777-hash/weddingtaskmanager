'use client';
import { API_URL } from '@/lib/api/config';


import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Sparkles, Calendar, Heart, Shield, Cpu, Users, Layers, Activity } from 'lucide-react';
import CinematicBackground from '../components/CinematicBackground';

export default function LandingPage() {
  const router = useRouter();
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Logging in as the pre-seeded demo user
  const handleExploreDemo = async () => {
    setLoadingDemo(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'demo@everafterai.com',
          password: 'password123',
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('everafter-token', data.token);
        localStorage.setItem('everafter-user', JSON.stringify(data.user));
        router.push('/dashboard');
      } else {
        const err = await res.json();
        setErrorMsg(err.error || 'Failed to authenticate demo user.');
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Server offline. Running demo locally in frontend mock mode...');
      
      // Fallback local mock token if server is completely offline so UI is still inspectable!
      const mockUser = {
        id: 'mock-user-123',
        name: 'Sophia & Julian (Local Mock)',
        email: 'demo@everafterai.com',
        role: 'couple',
        theme: 'rose_gold',
        currency: 'INR',
        budgetLimit: 2500000
      };
      localStorage.setItem('everafter-token', 'mock-jwt-token');
      localStorage.setItem('everafter-user', JSON.stringify(mockUser));
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-between px-4 sm:px-6 py-8 sm:py-12 md:py-20 bg-[var(--background-base)] text-[var(--text-primary)] transition-all">
      {/* Background layer */}
      <CinematicBackground />

      {/* Header bar */}
      <header className="w-full max-w-6xl z-10 flex items-center justify-between mb-8 md:mb-12">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-[#B76E79] to-[#D4AF37] flex items-center justify-center shadow-md animate-float">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-display font-semibold tracking-wide bg-gradient-to-r from-[#B76E79] to-[#D4AF37] bg-clip-text text-transparent">
            EverAfter AI
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
            Sign In
          </Link>
          <Link href="/register" className="glass px-5 py-2 rounded-full text-xs font-semibold text-[var(--text-primary)] hover:bg-[rgba(var(--primary-accent-rgb),0.05)] transition-all shadow-sm">
            Sign Up
          </Link>
        </div>
      </header>

      {/* Main hero area */}
      <main className="w-full max-w-6xl z-10 flex flex-col lg:flex-row items-center gap-8 lg:gap-16 my-auto">
        <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left gap-6">
          
          {/* Top highlight badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B76E79]/10 border border-[#B76E79]/20 text-xs font-medium text-[#B76E79] animate-pulse">
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>The Future of Wedding Planning</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-semibold leading-[1.15] tracking-tight max-w-xl">
            Plan Your <span className="bg-gradient-to-r from-[#B76E79] to-[#D4AF37] bg-clip-text text-transparent font-medium">Dream Wedding</span>.
            <br />
            Organize Every Detail.
            <br />
            Celebrate Every Moment.
          </h1>

          <p className="text-base md:text-lg text-[var(--text-secondary)] leading-relaxed max-w-lg font-light">
            Plan your wedding effortlessly with AI-powered task management, vendor coordination, budget tracking, guest management, and collaborative planning—all in one beautiful platform.
          </p>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-600 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mt-4">
            <Link 
              href="/register" 
              className="flex items-center justify-center px-8 py-3.5 rounded-full bg-gradient-to-r from-[#B76E79] to-[#D4AF37] hover:scale-[1.02] active:scale-[0.98] transition-all text-white font-semibold text-sm shadow-xl hover:shadow-[0_15px_30px_-5px_rgba(183,110,121,0.4)] cursor-pointer"
            >
              Start Planning
            </Link>
            <button 
              onClick={handleExploreDemo}
              disabled={loadingDemo}
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-full glass hover:bg-[rgba(var(--primary-accent-rgb),0.05)] active:scale-[0.98] transition-all text-[var(--text-primary)] font-semibold text-sm shadow-md cursor-pointer border border-[var(--border-color)]"
            >
              <span>{loadingDemo ? 'Launching...' : 'Explore Demo'}</span>
              <Sparkles className="h-4 w-4 text-[#D4AF37]" />
            </button>
          </div>
        </div>

        {/* Hero Illustration */}
        <div className="flex-1 w-full max-w-sm sm:max-w-md lg:max-w-none flex justify-center relative">
          
          {/* Floating Roses Deco Image - Left Bottom (hidden on mobile) */}
          <div className="hidden md:block absolute -left-12 -bottom-12 w-40 h-40 lg:w-48 lg:h-48 pointer-events-none z-10 animate-float delay-2">
            <Image 
              src="/images/luxury_wedding_roses.png"
              alt="Decorative Wedding Roses"
              fill
              className="object-contain opacity-85"
            />
          </div>

          {/* Floating Roses Deco Image - Right Top (hidden on mobile) */}
          <div className="hidden md:block absolute -right-12 -top-12 w-40 h-40 lg:w-48 lg:h-48 pointer-events-none z-10 animate-float">
            <Image 
              src="/images/luxury_wedding_roses.png"
              alt="Decorative Wedding Roses"
              fill
              className="object-contain opacity-85 rotate-180"
            />
          </div>

          <div className="relative p-2 sm:p-2.5 bg-white/30 dark:bg-black/30 backdrop-blur-md rounded-[24px] sm:rounded-[32px] border border-white/20 shadow-2xl animate-float delay-1 w-full max-w-lg">
            <div className="relative overflow-hidden rounded-[16px] sm:rounded-[22px] bg-zinc-900 border border-zinc-800 h-56 sm:h-72 md:h-96 w-full flex items-center justify-center">
              <Image 
                src="/images/wedding_dashboard_3d.png"
                alt="EverAfter AI Dashboard Mockup"
                fill
                priority
                className="object-cover opacity-90 transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
              
              {/* Overlay countdown badge */}
              <div className="absolute bottom-6 left-6 right-6 p-4 glass rounded-2xl flex items-center justify-between border border-white/10 shadow-lg">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider text-white/60">Days Until Wedding</span>
                  <span className="text-xl font-display font-semibold text-white">Julian & Sophia</span>
                </div>
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white text-sm font-bold shadow-md">
                  76 Days Left
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom feature details grid */}
      <footer className="w-full max-w-6xl z-10 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-10 sm:mt-16 md:mt-24 pt-6 sm:pt-8 border-t border-[var(--border-color)]">
        {[
          { label: 'AI Wedding Planner', desc: 'Checks timelines, estimates budgets & checklists.', icon: Cpu },
          { label: 'Task Management', desc: 'Kanban boards, archives, comments & subtasks.', icon: Layers },
          { label: 'RSVP Guest List', desc: 'Meal preference tracker, table assignment.', icon: Users },
          { label: 'Collaborative Sync', desc: 'Presence controls & socket-io real-time actions.', icon: Activity }
        ].map((f, idx) => {
          const Icon = f.icon;
          return (
            <div key={idx} className="flex flex-col gap-2 p-4 rounded-2xl hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-all">
              <div className="h-8 w-8 rounded-full bg-[rgba(var(--primary-accent-rgb),0.1)] flex items-center justify-center text-[var(--primary-accent)] mb-2">
                <Icon className="h-4.5 w-4.5" />
              </div>
              <h3 className="font-semibold text-sm">{f.label}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
            </div>
          );
        })}
      </footer>
    </div>
  );
}
