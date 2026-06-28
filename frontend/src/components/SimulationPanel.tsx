'use client';
import { API_URL } from '@/lib/api/config';
import { createSocketConnection } from '@/lib/socket';


import React, { useState, useEffect } from 'react';
import { Play, UserCheck, ShieldCheck, HelpCircle, Eye, Monitor } from 'lucide-react';
import { Socket } from 'socket.io-client';

export default function SimulationPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [cursorActive, setCursorActive] = useState(false);
  const [plannerTyping, setPlannerTyping] = useState(false);
  
  // Custom mock cursors state
  const [mockCursorPos, setMockCursorPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // Establish connection to backend
    const s = createSocketConnection();
    setSocket(s);

    // Watch for other cursor updates to render them if socket receives cursor-update
    s.on('cursor-update', (data: any) => {
      if (data.name === 'Sophia (Wedding Planner)') {
        setMockCursorPos({ x: data.x, y: data.y });
      }
    });

    return () => {
      s.disconnect();
    };
  }, []);

  // Simulates a cursor moving in a circular path
  useEffect(() => {
    if (!cursorActive || !socket) {
      setMockCursorPos(null);
      return;
    }

    let angle = 0;
    const interval = setInterval(() => {
      angle += 0.05;
      // Calculate coordinates centered around screen center
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const x = centerX + Math.cos(angle) * 200 + Math.sin(angle * 2) * 50;
      const y = centerY + Math.sin(angle) * 150;

      socket.emit('cursor-move', {
        x,
        y,
        name: 'Sophia (Wedding Planner)',
        color: '#D4AF37',
      });
      
      setMockCursorPos({ x, y });
    }, 50);

    return () => clearInterval(interval);
  }, [cursorActive, socket]);

  const handleSimulateRSVP = () => {
    if (!socket) return;
    const guestNames = [
      'Duchess Eleanor Vance',
      'The Carter Family',
      'Aiden Sterling (Best Man)',
      'Lady Penelope Rose'
    ];
    const chosen = guestNames[Math.floor(Math.random() * guestNames.length)];
    
    // Send socket update
    socket.emit('task-update', {
      action: 'RSVP Yes',
      taskName: chosen,
      user: 'Guest Portal'
    });
    
    // Hit backend API to write notification
    const token = localStorage.getItem('everafter-token');
    fetch(`${API_URL}/notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        text: `💌 Guest RSVP: ${chosen} confirmed attendance (Vegetarian meal preferred)`,
        type: 'rsvp'
      })
    }).catch(console.error);
  };

  const handleSimulateTaskCompletion = () => {
    if (!socket) return;
    
    socket.emit('task-update', {
      action: 'completed',
      taskName: 'Arrange DJ & Choreographer for Sangeet Night',
      user: 'Sophia (Wedding Planner)'
    });

    const token = localStorage.getItem('everafter-token');
    fetch(`${API_URL}/notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        text: `✅ Sophia (Wedding Planner) completed: "Arrange DJ & Choreographer for Sangeet Night"`,
        type: 'task'
      })
    }).catch(console.error);
  };

  const handleSimulateTyping = () => {
    if (!socket) return;
    
    setPlannerTyping(true);
    socket.emit('typing-start', {
      name: 'Sophia (Wedding Planner)',
      taskName: 'Selecting floral color palettes'
    });

    setTimeout(() => {
      socket.emit('typing-stop');
      setPlannerTyping(false);
    }, 4000);
  };

  return (
    <>
      {/* Simulation Trigger Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white shadow-2xl hover:scale-105 transition-all text-xs font-semibold cursor-pointer border border-white/20"
        >
          <Monitor className="h-4 w-4" />
          <span>Simulation Controls</span>
        </button>
      </div>

      {/* Control Box */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-72 glass-premium border border-[var(--border-color)] rounded-2xl p-4 shadow-2xl animate-fade-in text-xs">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-sm">Simulation Studio</h3>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          
          <p className="text-[10px] text-[var(--text-secondary)] mb-4">
            Test the Socket.io real-time engine and multiplayer actions in your local session.
          </p>

          <div className="space-y-2">
            <button
              onClick={() => setCursorActive(!cursorActive)}
              className={`w-full py-2.5 px-3 rounded-xl border flex items-center justify-between font-medium cursor-pointer transition-all ${
                cursorActive 
                  ? 'bg-[#D4AF37]/10 border-[#D4AF37] text-[#D4AF37]' 
                  : 'border-[var(--border-color)] text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-2">
                <Eye className="h-3.5 w-3.5" />
                <span>Planner Cursor Presence</span>
              </span>
              <span className="text-[10px] uppercase font-bold">{cursorActive ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={handleSimulateTyping}
              disabled={plannerTyping}
              className={`w-full py-2.5 px-3 rounded-xl border border-[var(--border-color)] flex items-center gap-2 font-medium cursor-pointer transition-all ${
                plannerTyping ? 'bg-indigo-500/10 text-indigo-500' : 'text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{plannerTyping ? 'Planner is typing...' : 'Simulate: Planner Typing'}</span>
            </button>

            <button
              onClick={handleSimulateRSVP}
              className="w-full py-2.5 px-3 rounded-xl border border-[var(--border-color)] flex items-center gap-2 font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-all"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Simulate: Guest RSVP</span>
            </button>

            <button
              onClick={handleSimulateTaskCompletion}
              className="w-full py-2.5 px-3 rounded-xl border border-[var(--border-color)] flex items-center gap-2 font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-all"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Simulate: Task Completion</span>
            </button>
          </div>
        </div>
      )}

      {/* Render Mock Collaborative Cursor */}
      {mockCursorPos && (
        <div
          className="fixed pointer-events-none z-50 flex flex-col items-start transition-all duration-75"
          style={{
            left: `${mockCursorPos.x}px`,
            top: `${mockCursorPos.y}px`,
          }}
        >
          {/* Cursor SVG */}
          <svg className="w-5 h-5 text-[#D4AF37] drop-shadow-md" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4.5,3v15.2l4-4l3.1,7.2l3.4-1.5l-3.1-7.2l5.1,0.1L4.5,3z" />
          </svg>
          <div className="bg-[#D4AF37] text-white px-2 py-0.5 rounded-full text-[9px] font-semibold mt-1 shadow-md">
            Sophia (Wedding Planner)
          </div>
        </div>
      )}
    </>
  );
}
