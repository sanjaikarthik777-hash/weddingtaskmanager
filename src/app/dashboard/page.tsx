'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import SimulationPanel from '../../components/SimulationPanel';
import { 
  Calendar, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  IndianRupee, 
  Users, 
  Briefcase, 
  TrendingUp, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export default function DashboardPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);

  // States for aggregated stats
  const [tasksCount, setTasksCount] = useState({ total: 0, completed: 0, pending: 0, overdue: 0 });
  const [budgetStats, setBudgetStats] = useState({ limit: 2500000, estimated: 0, actual: 0, paid: 0, remaining: 2500000 });
  const [guestsCount, setGuestsCount] = useState({ total: 0, yes: 0, pending: 0 });
  const [vendorsCount, setVendorsCount] = useState({ total: 0, paid: 0, pending: 0 });
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  // Chart Data states
  const [categoryBudgetChart, setCategoryBudgetChart] = useState<any[]>([]);
  const [taskStatusChart, setTaskStatusChart] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem('everafter-token');
    const localUser = localStorage.getItem('everafter-user');

    if (!token || !localUser) {
      router.push('/login');
      return;
    }
    
    setUser(JSON.parse(localUser));
    fetchDashboardData(token);
  }, [router]);

  const fetchDashboardData = async (token: string) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // 1. Fetch user to ensure latest details
      const userRes = await fetch('http://localhost:5000/api/auth/me', { headers });
      let activeUser: any = null;
      if (userRes.ok) {
        const u = await userRes.json();
        setUser(u);
        activeUser = u;
      }

      // 2. Fetch Tasks
      const tasksRes = await fetch('http://localhost:5000/api/tasks', { headers });
      if (tasksRes.ok) {
        const tasks = await tasksRes.json();
        const completed = tasks.filter((t: any) => t.status === 'Completed').length;
        const overdue = tasks.filter((t: any) => {
          if (t.status === 'Completed') return false;
          return t.dueDate && new Date(t.dueDate) < new Date();
        }).length;
        const total = tasks.length;
        setTasksCount({
          total,
          completed,
          pending: total - completed,
          overdue,
        });

        // Task Status Chart
        const statusMap = tasks.reduce((acc: any, t: any) => {
          acc[t.status] = (acc[t.status] || 0) + 1;
          return acc;
        }, {});
        setTaskStatusChart(Object.keys(statusMap).map(k => ({ name: k, value: statusMap[k] })));
      }

      // 3. Fetch Budget summary
      const budgetRes = await fetch('http://localhost:5000/api/budget/summary', { headers });
      if (budgetRes.ok) {
        const summary = await budgetRes.json();
        const userLimit = activeUser ? activeUser.budgetLimit : 2500000;
        setBudgetStats({
          limit: userLimit,
          estimated: summary.estimated,
          actual: summary.actual,
          paid: summary.paid,
          remaining: Math.max(0, userLimit - summary.actual),
        });
      }

      // 4. Fetch budget breakdown categories for charts
      const budgetItemsRes = await fetch('http://localhost:5000/api/budget', { headers });
      if (budgetItemsRes.ok) {
        const items = await budgetItemsRes.json();
        setCategoryBudgetChart(items.map((i: any) => ({
          name: i.category,
          Estimated: i.estimated || 0,
          Actual: i.actual || 0,
        })));
      }

      // 5. Fetch Guests
      const guestsRes = await fetch('http://localhost:5000/api/guests', { headers });
      if (guestsRes.ok) {
        const guests = await guestsRes.json();
        const yes = guests.filter((g: any) => g.rsvpStatus === 'Yes').length;
        const pending = guests.filter((g: any) => g.rsvpStatus === 'Pending').length;
        setGuestsCount({
          total: guests.length,
          yes,
          pending,
        });
      }

      // 6. Fetch Vendors
      const vendorsRes = await fetch('http://localhost:5000/api/vendors', { headers });
      if (vendorsRes.ok) {
        const vendors = await vendorsRes.json();
        const paid = vendors.filter((v: any) => v.paymentStatus === 'Fully Paid').length;
        setVendorsCount({
          total: vendors.length,
          paid,
          pending: vendors.length - paid,
        });
      }

      // 7. Fetch Timeline Progress
      const timelineRes = await fetch('http://localhost:5000/api/timeline', { headers });
      if (timelineRes.ok) {
        const timeline = await timelineRes.json();
        const completedMilestones = timeline.filter((m: any) => m.status === 'Completed').length;
        setTimelineProgress(timeline.length > 0 ? Math.round((completedMilestones / timeline.length) * 100) : 0);
      }

      // 8. Fetch Activities
      const activitiesRes = await fetch('http://localhost:5000/api/notifications', { headers });
      if (activitiesRes.ok) {
        const acts = await activitiesRes.json();
        setRecentActivities(acts.slice(0, 5));
      }

    } catch (e) {
      console.error('Failed to load dashboard data: ', e);
    }
  };

  // Helper: calculate days remaining until wedding
  const getDaysRemaining = () => {
    if (!user || !user.weddingDate) return 76; // fallback demo count
    const wDate = new Date(user.weddingDate);
    const today = new Date();
    const diff = wDate.getTime() - today.getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    return days > 0 ? days : 0;
  };

  if (!mounted || !user) return null;

  // Chart Styling config
  const COLORS = ['#B76E79', '#D4AF37', '#C8B6FF', '#2E8B57', '#0F172A', '#F8E8EE'];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)] relative">
      <CinematicBackground />
      <Navigation />
      
      {/* Simulation floating controllers */}
      <SimulationPanel />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-6 sm:space-y-8">
        
        {/* Welcome Section */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[var(--primary-accent)] font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Aesthetic Workspace Active</span>
            </div>
            <h1 className="text-3xl font-display font-semibold">
              Hello, {user.name}!
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Role: <span className="capitalize font-medium">{user.role}</span> • Synchronized with Live Sockets
            </p>
          </div>
          
          {/* Wedding date countdown display */}
          <div className="glass px-4 py-3 rounded-2xl flex items-center gap-3 border border-[var(--border-color)] w-full sm:w-auto">
            <div className="h-9 w-9 rounded-full bg-[rgba(var(--primary-accent-rgb),0.1)] flex items-center justify-center text-[var(--primary-accent)] shrink-0">
              <Calendar className="h-5 w-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider">Countdown to Vows</span>
              <span className="text-xs font-semibold font-sans truncate">
                {user.weddingDate ? `${new Date(user.weddingDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}` : 'TBD (Configure in settings)'}
              </span>
            </div>
            <div className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white text-xs font-bold shadow-md shrink-0 ml-auto">
              {getDaysRemaining()}d
            </div>
          </div>
        </section>

        {/* Analytics Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Task Completion Progress */}
          <div className="glass rounded-3xl p-5 border border-[var(--border-color)] flex flex-col justify-between min-h-[140px] hover:-translate-y-1 transition-all duration-300">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-semibold uppercase text-[var(--text-secondary)] tracking-wider">Tasks Completion</span>
              <CheckCircle className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-semibold font-sans">{tasksCount.completed}</span>
              <span className="text-xs text-[var(--text-secondary)]"> / {tasksCount.total} done</span>
            </div>
            <div className="w-full bg-black/5 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${tasksCount.total > 0 ? (tasksCount.completed / tasksCount.total) * 100 : 0}%` }}
              ></div>
            </div>
          </div>

          {/* Card 2: Budget Used vs Remaining */}
          <div className="glass rounded-3xl p-5 border border-[var(--border-color)] flex flex-col justify-between min-h-[140px] hover:-translate-y-1 transition-all duration-300">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-semibold uppercase text-[var(--text-secondary)] tracking-wider">Expenses / Limit</span>
              <IndianRupee className="h-5 w-5 text-[#D4AF37]" />
            </div>
            <div className="my-2">
              <span className="text-2xl font-semibold font-sans">₹{(budgetStats.actual / 100000).toFixed(2)}L</span>
              <span className="text-[10px] text-[var(--text-secondary)] block">Limit: ₹{(budgetStats.limit / 100000).toFixed(1)}L</span>
            </div>
            <div className="w-full bg-black/5 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#D4AF37] h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (budgetStats.actual / budgetStats.limit) * 100)}%` }}
              ></div>
            </div>
          </div>

          {/* Card 3: Guests RSVPs */}
          <div className="glass rounded-3xl p-5 border border-[var(--border-color)] flex flex-col justify-between min-h-[140px] hover:-translate-y-1 transition-all duration-300">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-semibold uppercase text-[var(--text-secondary)] tracking-wider">Guest List RSVPs</span>
              <Users className="h-5 w-5 text-[#B76E79]" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-semibold font-sans">{guestsCount.yes}</span>
              <span className="text-xs text-[var(--text-secondary)]"> Attending ({guestsCount.pending} pending)</span>
            </div>
            <div className="w-full bg-black/5 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#B76E79] h-full rounded-full transition-all duration-500"
                style={{ width: `${guestsCount.total > 0 ? (guestsCount.yes / guestsCount.total) * 100 : 0}%` }}
              ></div>
            </div>
          </div>

          {/* Card 4: Wedding timeline milestones progress */}
          <div className="glass rounded-3xl p-5 border border-[var(--border-color)] flex flex-col justify-between min-h-[140px] hover:-translate-y-1 transition-all duration-300">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-semibold uppercase text-[var(--text-secondary)] tracking-wider">Milestone Progress</span>
              <TrendingUp className="h-5 w-5 text-indigo-500" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-semibold font-sans">{timelineProgress}%</span>
              <span className="text-xs text-[var(--text-secondary)]"> phases completed</span>
            </div>
            <div className="w-full bg-black/5 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${timelineProgress}%` }}
              ></div>
            </div>
          </div>

        </section>

        {/* Charts & Graphs Section */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart 1: Budget Estimated vs Actual Breakdown */}
          <div className="lg:col-span-2 glass rounded-3xl p-6 border border-[var(--border-color)]">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">Budget Estimation vs Actual Costs</h3>
            <div className="h-80 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBudgetChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  <Bar dataKey="Estimated" fill="#C8B6FF" radius={[6, 6, 0, 0]} maxBarSize={30} />
                  <Bar dataKey="Actual" fill="#B76E79" radius={[6, 6, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Task status distributions */}
          <div className="glass rounded-3xl p-6 border border-[var(--border-color)] flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">Task Status Distribution</h3>
              <div className="h-60 w-full flex items-center justify-center text-xs">
                {taskStatusChart.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">No tasks available.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={taskStatusChart}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {taskStatusChart.map((entry, index) => (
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
            
            {/* Legend indicators */}
            <div className="grid grid-cols-3 gap-2 text-[10px] mt-4">
              {taskStatusChart.map((entry, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="truncate max-w-[65px] font-medium text-[var(--text-secondary)]">{entry.name} ({entry.value})</span>
                </div>
              ))}
            </div>
          </div>

        </section>

        {/* Dashboard Footer: Tasks & Activity feed */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Live Activity Feed */}
          <div className="glass rounded-3xl p-6 border border-[var(--border-color)] flex flex-col justify-between lg:col-span-1">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-2">
                <span>Recent Activities</span>
              </h3>
              <div className="space-y-4">
                {recentActivities.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)] py-4 text-center">No recent entries.</p>
                ) : (
                  recentActivities.map((act) => (
                    <div key={act.id} className="flex gap-3 text-xs leading-relaxed">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary-accent)] mt-1.5 shrink-0"></div>
                      <div className="flex flex-col">
                        <span className="text-[var(--text-primary)]">{act.text}</span>
                        <span className="text-[9px] text-[var(--text-secondary)] opacity-80 mt-0.5">
                          {new Date(act.createdAt).toLocaleDateString()} {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions & Vendor Progress summary */}
          <div className="glass rounded-3xl p-6 border border-[var(--border-color)] lg:col-span-2 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">Wedding Vendor Booking Tracker</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center mt-2">
                <div className="p-4 rounded-2xl bg-white/20 dark:bg-black/20 border border-[var(--border-color)]">
                  <Briefcase className="h-5 w-5 text-indigo-500 mx-auto mb-2" />
                  <span className="text-xl font-bold font-sans">{vendorsCount.total}</span>
                  <p className="text-[10px] text-[var(--text-secondary)] uppercase mt-1">Total Vendors</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/20 dark:bg-black/20 border border-[var(--border-color)]">
                  <CheckCircle className="h-5 w-5 text-emerald-500 mx-auto mb-2" />
                  <span className="text-xl font-bold font-sans">{vendorsCount.paid}</span>
                  <p className="text-[10px] text-[var(--text-secondary)] uppercase mt-1">Paid Bookings</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/20 dark:bg-black/20 border border-[var(--border-color)] col-span-2 md:col-span-1">
                  <Clock className="h-5 w-5 text-amber-500 mx-auto mb-2" />
                  <span className="text-xl font-bold font-sans">{vendorsCount.pending}</span>
                  <p className="text-[10px] text-[var(--text-secondary)] uppercase mt-1">Pending payments</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6 border-t border-[var(--border-color)] pt-4">
              <button 
                onClick={() => router.push('/tasks')}
                className="flex-1 flex items-center justify-between px-5 py-3.5 rounded-2xl bg-[rgba(var(--primary-accent-rgb),0.06)] hover:bg-[rgba(var(--primary-accent-rgb),0.1)] border border-[rgba(var(--primary-accent-rgb),0.1)] text-xs font-semibold text-[var(--primary-accent)] cursor-pointer transition-all"
              >
                <span>Manage Planner Tasks</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button 
                onClick={() => router.push('/ai-assistant')}
                className="flex-1 flex items-center justify-between px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#B76E79]/10 to-[#D4AF37]/10 hover:from-[#B76E79]/20 hover:to-[#D4AF37]/20 border border-[#D4AF37]/20 text-xs font-semibold text-[#D4AF37] cursor-pointer transition-all"
              >
                <span>Ask AI Assistant</span>
                <Sparkles className="h-4 w-4 text-[#D4AF37] animate-pulse" />
              </button>
            </div>
          </div>

        </section>

      </main>
    </div>
  );
}
