'use client';
import { API_URL } from '@/lib/api/config';
import { createSocketConnection } from '@/lib/socket';


import React, { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import { 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Calendar as CalendarIcon, 
  Clock, 
  CheckSquare, 
  Users,
  AlertCircle
} from 'lucide-react';
import { Socket } from 'socket.io-client';

interface Task {
  id: string;
  name: string;
  category: string;
  priority: string;
  status: string;
  dueDate: string;
  assignedMember: string;
  colorLabel: string;
}

export default function CalendarGridPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 8, 1)); // Default to Sept 2026 (Wedding month!)
  const [tasks, setTasks] = useState<Task[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    fetchTasks();
    const s = createSocketConnection();
    setSocket(s);

    s.on('live-update', () => {
      fetchTasks();
    });

    return () => {
      s.disconnect();
    };
  }, []);

  const fetchTasks = async () => {
    const token = localStorage.getItem('everafter-token');
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (e) {
      console.error(e);
      // Fallback mock
      const mockStr = localStorage.getItem('everafter-mock-tasks');
      if (mockStr) {
        setTasks(JSON.parse(mockStr));
      }
    }
  };

  const handleUpdateTaskDate = async (taskId: string, newDateStr: string) => {
    const token = localStorage.getItem('everafter-token');
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ dueDate: newDateStr })
      });
      if (res.ok) {
        fetchTasks();
        if (socket) {
          socket.emit('task-update', {
            action: 'due date shifted',
            taskName: task.name,
            user: 'Planner Calendar'
          });
        }
      }
    } catch (e) {
      const mockStr = localStorage.getItem('everafter-mock-tasks') || '[]';
      const updated = JSON.parse(mockStr).map((t: any) => t.id === taskId ? { ...t, dueDate: newDateStr } : t);
      localStorage.setItem('everafter-mock-tasks', JSON.stringify(updated));
      fetchTasks();
    }
  };

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      handleUpdateTaskDate(taskId, dateStr);
    }
  };

  // Calendar Helpers
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  // Month navigation
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Build grid calendar items
  const calendarCells = [];
  
  // Empty blocks before day 1
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push({ day: null, dateStr: '' });
  }

  // Active dates in month
  for (let d = 1; d <= daysInMonth; d++) {
    const pad = (num: number) => num.toString().padStart(2, '0');
    const dateStr = `${year}-${pad(month + 1)}-${pad(d)}`;
    calendarCells.push({ day: d, dateStr });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-5 sm:space-y-6">
        
        {/* Header Controls */}
        <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-semibold">Wedding Schedule</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Drag and drop cards on dates to reschedule planners and tasks</p>
          </div>

          <div className="flex items-center gap-3 glass px-4 py-2.5 rounded-2xl border border-[var(--border-color)]">
            <button onClick={prevMonth} className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"><ChevronLeft className="h-4 w-4" /></button>
            <span className="text-xs font-semibold w-28 text-center">{monthNames[month]} {year}</span>
            <button onClick={nextMonth} className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </section>

        {/* Days of week titles */}
        <section className="grid grid-cols-7 gap-2 text-center text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
        </section>

        {/* Grid cells */}
        <section className="grid grid-cols-7 gap-2">
          {calendarCells.map((cell, idx) => {
            if (!cell.day) {
              return <div key={`empty-${idx}`} className="aspect-square bg-transparent rounded-2xl"></div>;
            }

            const dayTasks = tasks.filter(t => t.dueDate === cell.dateStr);

            return (
              <div 
                key={cell.dateStr}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, cell.dateStr)}
                className="aspect-square glass rounded-2xl border border-[var(--border-color)] p-2 hover:bg-black/[0.01] dark:hover:bg-white/[0.01] flex flex-col justify-between transition-all"
              >
                {/* Day label */}
                <div className="text-right text-[10px] font-bold text-[var(--text-secondary)]">
                  {cell.day}
                </div>

                {/* Day tasks listings */}
                <div className="flex-grow overflow-y-auto space-y-1.5 mt-1 pr-0.5">
                  {dayTasks.map(task => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      className="p-1.5 rounded-lg border text-[9px] font-semibold text-white cursor-grab active:cursor-grabbing truncate transition-all shadow-sm"
                      style={{ 
                        backgroundColor: task.colorLabel || '#B76E79',
                        borderColor: 'rgba(255,255,255,0.1)'
                      }}
                      title={`${task.name} (${task.assignedMember})`}
                    >
                      {task.name}
                    </div>
                  ))}
                </div>

              </div>
            );
          })}
        </section>

      </main>
    </div>
  );
}
