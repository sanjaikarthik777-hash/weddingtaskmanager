'use client';
import { API_URL } from '@/lib/api/config';
import { createSocketConnection } from '@/lib/socket';


import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from '../context/ThemeContext';
import { 
  Bell, 
  Sparkles, 
  Palette, 
  LayoutDashboard, 
  CheckSquare, 
  PieChart, 
  Users, 
  Briefcase, 
  GitCommit, 
  Calendar as CalendarIcon, 
  Cpu, 
  Settings, 
  LogOut,
  Radio,
  Menu,
  X
} from 'lucide-react';
import { Socket } from 'socket.io-client';

interface NotificationItem {
  id: string;
  text: string;
  type: string;
  read: boolean;
  createdAt: string;
}

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  
  const [userName, setUserName] = useState('Sophia & Julian');
  const [userRole, setUserRole] = useState('couple');
  const [notifOpen, setNotifOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Notification states
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Socket states
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);

  // Get user profile details
  useEffect(() => {
    const localUser = localStorage.getItem('everafter-user');
    if (localUser) {
      const parsed = JSON.parse(localUser);
      setUserName(parsed.name || 'Sophia & Julian');
      setUserRole(parsed.role || 'couple');
    }
  }, []);

  // Close dropdowns on route change
  useEffect(() => {
    setNotifOpen(false);
    setThemeOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('everafter-token');
      const res = await fetch(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        setUnreadCount(data.filter((n: any) => !n.read).length);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  // Socket Connection Setup
  useEffect(() => {
    const localUser = localStorage.getItem('everafter-user');
    if (!localUser) return;
    const parsedUser = JSON.parse(localUser);

    const newSocket = createSocketConnection();
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setSocketConnected(true);
      newSocket.emit('join-wedding', {
        userId: parsedUser.id,
        name: parsedUser.name,
        role: parsedUser.role
      });
    });

    newSocket.on('online-users', (usersList: any[]) => {
      setOnlineUsers(usersList);
    });

    newSocket.on('live-update', () => {
      fetchNotifications();
    });

    newSocket.on('disconnect', () => {
      setSocketConnected(false);
    });

    return () => { newSocket.disconnect(); };
  }, []);

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem('everafter-token');
      await fetch(`${API_URL}/notifications/mark-all-read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkSingleRead = async (id: string) => {
    try {
      const token = localStorage.getItem('everafter-token');
      await fetch(`${API_URL}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('everafter-token');
    localStorage.removeItem('everafter-user');
    router.push('/login');
  };

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Tasks', path: '/tasks', icon: CheckSquare },
    { label: 'Budget', path: '/budget', icon: PieChart },
    { label: 'Guests', path: '/guests', icon: Users },
    { label: 'Vendors', path: '/vendors', icon: Briefcase },
    { label: 'Timeline', path: '/timeline', icon: GitCommit },
    { label: 'Calendar', path: '/calendar', icon: CalendarIcon },
    { label: 'AI Planner', path: '/ai-assistant', icon: Cpu },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  // Bottom bar: first 5 items + AI + more
  const bottomItems = menuItems.slice(0, 4);
  const moreItems = menuItems.slice(4);

  const themes = [
    { id: 'rose_gold', label: 'Rose Gold', color: '#B76E79' },
    { id: 'champagne', label: 'Champagne Gold', color: '#D4AF37' },
    { id: 'royal_navy', label: 'Royal Navy', color: '#0F172A' },
    { id: 'luxury_light', label: 'Luxury Light', color: '#FAFAFA' },
    { id: 'luxury_dark', label: 'Luxury Dark', color: '#0A0A0C' },
    { id: 'glass', label: 'Glass Theme', color: 'rgba(255, 255, 255, 0.4)' },
  ];

  return (
    <>
      {/* ── Top Header ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 w-full glass border-b border-[var(--border-color)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">

          {/* Brand logo */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-tr from-[#B76E79] to-[#D4AF37] flex items-center justify-center shadow-md animate-float">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <Link
              href="/dashboard"
              className="text-base sm:text-lg font-display font-semibold tracking-wide bg-gradient-to-r from-[var(--primary-accent)] to-[#D4AF37] bg-clip-text text-transparent truncate"
            >
              EverAfter AI
            </Link>

            {/* Real-time status — hidden on very small screens */}
            <div className="hidden sm:flex items-center gap-1 ml-2 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-600 font-medium whitespace-nowrap">
              <Radio className={`h-3 w-3 ${socketConnected ? 'animate-pulse' : 'text-gray-400'}`} />
              <span className="hidden md:inline">{socketConnected ? `Live (${onlineUsers.length})` : 'Offline'}</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 flex-1 justify-center">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 whitespace-nowrap ${
                    active
                      ? 'bg-[var(--primary-accent)] text-white shadow-sm font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[rgba(var(--primary-accent-rgb),0.05)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Action Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">

            {/* Mobile hamburger — opens full-screen nav overlay */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full text-[var(--text-secondary)] hover:bg-[rgba(var(--primary-accent-rgb),0.05)] transition-all"
              aria-label="Open menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Theme Switcher */}
            <div className="relative">
              <button
                onClick={() => { setThemeOpen(!themeOpen); setNotifOpen(false); }}
                className="p-2 rounded-full text-[var(--text-secondary)] hover:bg-[rgba(var(--primary-accent-rgb),0.05)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
                title="Switch Theme"
              >
                <Palette className="h-4.5 w-4.5" />
              </button>

              {themeOpen && (
                <div className="absolute right-0 mt-3 w-52 glass-premium rounded-2xl p-3 shadow-2xl border border-[var(--border-color)] z-50">
                  <h4 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2 px-1">Theme Aesthetic</h4>
                  <div className="grid grid-cols-2 gap-1.5">
                    {themes.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => { setTheme(t.id as any); setThemeOpen(false); }}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-[11px] font-medium text-left transition-all ${
                          theme === t.id
                            ? 'bg-[var(--primary-accent)] text-white'
                            : 'text-[var(--text-primary)] hover:bg-black/[0.03]'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: t.color }} />
                        <span className="truncate">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(!notifOpen); setThemeOpen(false); }}
                className="relative p-2 rounded-full text-[var(--text-secondary)] hover:bg-[rgba(var(--primary-accent-rgb),0.05)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 bg-rose-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-3 w-72 sm:w-80 glass-premium rounded-2xl p-4 shadow-2xl border border-[var(--border-color)] max-h-80 overflow-y-auto z-50">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-xs font-semibold">Activity Feed</h4>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} className="text-[10px] text-[var(--primary-accent)] hover:underline font-medium">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-[var(--text-secondary)] text-center py-4">No recent activities.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => !n.read && handleMarkSingleRead(n.id)}
                          className={`p-2.5 rounded-xl border transition-all text-xs cursor-pointer ${
                            n.read
                              ? 'bg-transparent border-transparent text-[var(--text-secondary)]'
                              : 'bg-[rgba(var(--primary-accent-rgb),0.05)] border-[rgba(var(--primary-accent-rgb),0.1)] text-[var(--text-primary)] font-medium'
                          }`}
                        >
                          <div className="flex justify-between gap-1">
                            <span className="line-clamp-2">{n.text}</span>
                            {!n.read && <span className="w-1.5 h-1.5 bg-[var(--primary-accent)] rounded-full shrink-0 mt-1" />}
                          </div>
                          <span className="text-[10px] text-[var(--text-secondary)] opacity-80 block mt-1">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User + Logout */}
            <div className="flex items-center gap-1.5 pl-1.5 border-l border-[var(--border-color)]">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-[10px] font-semibold text-[var(--text-primary)] max-w-[90px] truncate">{userName}</span>
                <span className="text-[9px] uppercase tracking-wider text-[var(--text-secondary)]">{userRole}</span>
              </div>
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#B76E79] to-[#D4AF37] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                {userName.charAt(0)}
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-full text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Mobile Full-Screen Menu Overlay ────────────────────── */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 glass-premium flex flex-col p-6 pt-20 gap-2 overflow-y-auto">
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full text-[var(--text-secondary)] hover:bg-black/5"
          >
            <X className="h-5 w-5" />
          </button>

          <p className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-secondary)] mb-2">Navigation</p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-[var(--primary-accent)] text-white shadow-sm'
                    : 'text-[var(--text-primary)] hover:bg-[rgba(var(--primary-accent-rgb),0.05)]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition-all w-full"
            >
              <LogOut className="h-5 w-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Mobile Bottom Bar (visible on < lg) ────────────────── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-[var(--border-color)] px-1 py-1 flex items-center justify-around">
        {[
          { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
          { label: 'Tasks', path: '/tasks', icon: CheckSquare },
          { label: 'Budget', path: '/budget', icon: PieChart },
          { label: 'Guests', path: '/guests', icon: Users },
          { label: 'AI', path: '/ai-assistant', icon: Cpu },
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all ${
                active
                  ? 'text-[var(--primary-accent)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Icon className={`h-5 w-5 transition-transform ${active ? 'scale-110' : ''}`} />
              <span className="text-[9px] font-medium">{item.label}</span>
            </Link>
          );
        })}

        {/* More button — triggers full screen overlay */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all text-[var(--text-secondary)]"
        >
          <Menu className="h-5 w-5" />
          <span className="text-[9px] font-medium">More</span>
        </button>
      </div>
    </>
  );
}
