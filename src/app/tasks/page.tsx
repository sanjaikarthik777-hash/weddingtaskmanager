'use client';

import React, { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash, 
  Archive, 
  RotateCcw, 
  Copy, 
  CheckSquare, 
  Calendar, 
  Tag, 
  User, 
  MessageSquare,
  Sparkles,
  Columns,
  List,
  Edit2
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface Task {
  id: string;
  name: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  dueDate: string;
  weddingPhase: string;
  assignedMember: string;
  budget: number;
  checklist: { id: string; text: string; completed: boolean }[];
  progress: number;
  tags: string[];
  colorLabel: string;
  isArchived?: boolean;
}

const CATEGORIES = [
  'Venue', 'Photography', 'Decoration', 'Invitation', 'Shopping', 'Catering',
  'Music', 'Bride Preparation', 'Groom Preparation', 'Wedding Ceremony',
  'Mehendi', 'Sangeet', 'Honeymoon', 'Others'
];

const STATUSES = ['Planning', 'Pending', 'In Progress', 'Completed', 'Cancelled'];
const PRIORITIES = ['High', 'Medium', 'Low'];

export default function TaskManagementPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [showArchived, setShowArchived] = useState(false);

  // Active user details
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Form Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskName, setTaskName] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskCategory, setTaskCategory] = useState('Decoration');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskStatus, setTaskStatus] = useState('Planning');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskPhase, setTaskPhase] = useState('Venue Booking');
  const [taskAssignee, setTaskAssignee] = useState('Sophia');
  const [taskBudget, setTaskBudget] = useState('50000');
  const [taskChecklist, setTaskChecklist] = useState<{ id: string; text: string; completed: boolean }[]>([]);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [taskTags, setTaskTags] = useState('');

  // Details Modal + Comment Box
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');

  // Socket
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const localUser = localStorage.getItem('everafter-user');
    if (localUser) {
      setCurrentUser(JSON.parse(localUser));
    }

    const s = io('http://localhost:5000');
    setSocket(s);

    s.on('connect', () => {
      if (localUser) {
        const u = JSON.parse(localUser);
        s.emit('join-wedding', { userId: u.id, name: u.name, role: u.role });
      }
    });

    // Listen to live tasks reloads
    s.on('live-update', () => {
      fetchTasks();
    });

    fetchTasks();

    return () => {
      s.disconnect();
    };
  }, [showArchived]);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('everafter-token');
      const res = await fetch(`http://localhost:5000/api/tasks?archived=${showArchived}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (e) {
      console.error(e);
      // Mock Fallback offline state
      const mockTasksString = localStorage.getItem('everafter-mock-tasks');
      if (mockTasksString) {
        setTasks(JSON.parse(mockTasksString).filter((t: any) => showArchived ? t.isArchived : !t.isArchived));
      } else {
        const defaultMock = [
          {
            id: 'mock-t-1',
            name: 'Order Champagne Rose Table Decor',
            description: 'Order 40 centerpieces, gold ribbons, glass vases.',
            category: 'Decoration',
            priority: 'High',
            status: 'In Progress',
            dueDate: '2026-08-15',
            weddingPhase: 'Venue Booking',
            assignedMember: 'Sophia',
            budget: 65000,
            checklist: [{ id: 'cl-1', text: 'Select table fabrics', completed: true }, { id: 'cl-2', text: 'Pay deposit to florist', completed: false }],
            progress: 50,
            tags: ['floral', 'tables'],
            colorLabel: '#B76E79',
          }
        ];
        localStorage.setItem('everafter-mock-tasks', JSON.stringify(defaultMock));
        setTasks(defaultMock);
      }
    }
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('everafter-token');

    const payload = {
      name: taskName,
      description: taskDesc,
      category: taskCategory,
      priority: taskPriority,
      status: taskStatus,
      dueDate: taskDueDate,
      weddingPhase: taskPhase,
      assignedMember: taskAssignee,
      budget: Number(taskBudget) || 0,
      checklist: taskChecklist,
      tags: taskTags.split(',').map(t => t.trim()).filter(t => t),
      colorLabel: taskCategory === 'Decoration' ? '#B76E79' : taskCategory === 'Shopping' ? '#0F172A' : '#D4AF37',
    };

    try {
      let res;
      if (editingTask) {
        res = await fetch(`http://localhost:5000/api/tasks/${editingTask.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('http://localhost:5000/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        // Emit Socket event
        if (socket) {
          socket.emit('task-update', {
            action: editingTask ? 'updated' : 'created',
            taskName: taskName,
            user: currentUser?.name || 'User'
          });
        }
        setModalOpen(false);
        fetchTasks();
      }
    } catch (e) {
      // Local storage edit mockup for offline mode
      const mockTasksString = localStorage.getItem('everafter-mock-tasks') || '[]';
      let mockTasks = JSON.parse(mockTasksString);

      if (editingTask) {
        mockTasks = mockTasks.map((t: any) => t.id === editingTask.id ? { ...t, ...payload, progress: calculateProgress(taskChecklist) } : t);
      } else {
        mockTasks.push({
          id: 'mock-' + Date.now(),
          ...payload,
          progress: calculateProgress(taskChecklist),
          comments: []
        });
      }
      localStorage.setItem('everafter-mock-tasks', JSON.stringify(mockTasks));
      setModalOpen(false);
      fetchTasks();
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const token = localStorage.getItem('everafter-token');
      await fetch(`http://localhost:5000/api/tasks/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTasks();
    } catch (e) {
      const mockTasks = JSON.parse(localStorage.getItem('everafter-mock-tasks') || '[]');
      localStorage.setItem('everafter-mock-tasks', JSON.stringify(mockTasks.filter((t: any) => t.id !== id)));
      fetchTasks();
    }
  };

  const handleArchiveTask = async (id: string, name: string) => {
    try {
      const token = localStorage.getItem('everafter-token');
      await fetch(`http://localhost:5000/api/tasks/${id}/archive`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (socket) {
        socket.emit('task-update', { action: 'archived', taskName: name, user: currentUser?.name || 'User' });
      }
      fetchTasks();
    } catch (e) {
      const mockTasks = JSON.parse(localStorage.getItem('everafter-mock-tasks') || '[]');
      localStorage.setItem('everafter-mock-tasks', JSON.stringify(mockTasks.map((t: any) => t.id === id ? { ...t, isArchived: true } : t)));
      fetchTasks();
    }
  };

  const handleRestoreTask = async (id: string, name: string) => {
    try {
      const token = localStorage.getItem('everafter-token');
      await fetch(`http://localhost:5000/api/tasks/${id}/restore`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (socket) {
        socket.emit('task-update', { action: 'restored', taskName: name, user: currentUser?.name || 'User' });
      }
      fetchTasks();
    } catch (e) {
      const mockTasks = JSON.parse(localStorage.getItem('everafter-mock-tasks') || '[]');
      localStorage.setItem('everafter-mock-tasks', JSON.stringify(mockTasks.map((t: any) => t.id === id ? { ...t, isArchived: false } : t)));
      fetchTasks();
    }
  };

  const handleDuplicateTask = async (id: string, name: string) => {
    try {
      const token = localStorage.getItem('everafter-token');
      await fetch(`http://localhost:5000/api/tasks/${id}/duplicate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTasks();
    } catch (e) {
      const mockTasks = JSON.parse(localStorage.getItem('everafter-mock-tasks') || '[]');
      const origin = mockTasks.find((t: any) => t.id === id);
      if (origin) {
        mockTasks.push({
          ...origin,
          id: 'mock-' + Date.now(),
          name: `Copy of ${origin.name}`,
        });
      }
      localStorage.setItem('everafter-mock-tasks', JSON.stringify(mockTasks));
      fetchTasks();
    }
  };

  // Comments Fetch & Save
  const handleOpenDetails = async (task: Task) => {
    setSelectedTask(task);
    setDetailsOpen(true);
    setComments([]);

    try {
      const token = localStorage.getItem('everafter-token');
      const res = await fetch(`http://localhost:5000/api/tasks/${task.id}/comments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (e) {
      console.log('Mock offline comments fetching');
      const savedComs = localStorage.getItem(`mock-comments-${task.id}`) || '[]';
      setComments(JSON.parse(savedComs));
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim() || !selectedTask) return;
    const token = localStorage.getItem('everafter-token');

    try {
      const res = await fetch(`http://localhost:5000/api/tasks/${selectedTask.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: newComment })
      });
      if (res.ok) {
        setNewComment('');
        handleOpenDetails(selectedTask); // reload
      }
    } catch (e) {
      const mockCommentsKey = `mock-comments-${selectedTask.id}`;
      const existing = JSON.parse(localStorage.getItem(mockCommentsKey) || '[]');
      const added = {
        id: 'mock-c-' + Date.now(),
        taskId: selectedTask.id,
        user: currentUser?.name || 'Fiancé (Mock)',
        text: newComment,
        createdAt: new Date().toISOString()
      };
      existing.push(added);
      localStorage.setItem(mockCommentsKey, JSON.stringify(existing));
      setComments(existing);
      setNewComment('');
    }
  };

  // Helper values
  const calculateProgress = (checklist: any[]) => {
    if (checklist.length === 0) return 0;
    return Math.round((checklist.filter(c => c.completed).length / checklist.length) * 100);
  };

  const toggleChecklistItem = async (task: Task, index: number) => {
    const updatedChecklist = [...task.checklist];
    updatedChecklist[index].completed = !updatedChecklist[index].completed;
    
    const token = localStorage.getItem('everafter-token');
    try {
      await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ checklist: updatedChecklist })
      });
      fetchTasks();
    } catch (e) {
      const mockTasks = JSON.parse(localStorage.getItem('everafter-mock-tasks') || '[]');
      const mod = mockTasks.map((t: any) => t.id === task.id ? { ...t, checklist: updatedChecklist, progress: calculateProgress(updatedChecklist) } : t);
      localStorage.setItem('everafter-mock-tasks', JSON.stringify(mod));
      fetchTasks();
    }
  };

  const openAddModal = () => {
    setEditingTask(null);
    setTaskName('');
    setTaskDesc('');
    setTaskCategory('Decoration');
    setTaskPriority('Medium');
    setTaskStatus('Planning');
    setTaskDueDate('');
    setTaskPhase('Venue Booking');
    setTaskAssignee('Sophia');
    setTaskBudget('50000');
    setTaskChecklist([]);
    setTaskTags('');
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTaskName(task.name);
    setTaskDesc(task.description);
    setTaskCategory(task.category);
    setTaskPriority(task.priority);
    setTaskStatus(task.status);
    setTaskDueDate(task.dueDate || '');
    setTaskPhase(task.weddingPhase);
    setTaskAssignee(task.assignedMember);
    setTaskBudget(task.budget.toString());
    setTaskChecklist(task.checklist || []);
    setTaskTags(task.tags?.join(', ') || '');
    setModalOpen(true);
  };

  // Filter and search
  const filteredTasks = tasks.filter((t) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = t.name.toLowerCase().includes(query) || t.description.toLowerCase().includes(query);
    const matchesCategory = filterCategory ? t.category === filterCategory : true;
    const matchesPriority = filterPriority ? t.priority === filterPriority : true;
    const matchesStatus = filterStatus ? t.status === filterStatus : true;
    return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-5 sm:space-y-6">
        
        {/* Header Actions */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-semibold">Wedding Tasks Board</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Manage checklist items and wedding phases in real-time</p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={() => setShowArchived(!showArchived)}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition-all ${
                showArchived 
                  ? 'bg-rose-500/10 border-rose-500 text-rose-500' 
                  : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Archive className="h-4.5 w-4.5" />
              <span>{showArchived ? 'View Active' : 'View Archived'}</span>
            </button>

            <button
              onClick={openAddModal}
              className="flex-1 md:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md hover:scale-[1.01] transition-all cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" />
              <span>Create Task</span>
            </button>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <section className="glass rounded-2xl p-3 sm:p-4 border border-[var(--border-color)] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Search wedding tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--primary-accent)]"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 text-xs focus:outline-none"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 text-xs focus:outline-none"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p} Priority</option>)}
          </select>

          {/* View mode toggle */}
          <div className="flex rounded-xl border border-[var(--border-color)] overflow-hidden h-10 p-0.5">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                viewMode === 'kanban' ? 'bg-[var(--primary-accent)] text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              <Columns className="h-4 w-4" />
              <span className="hidden sm:inline">Board</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                viewMode === 'list' ? 'bg-[var(--primary-accent)] text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>

        </section>

        {/* Board / List Contents */}
        {viewMode === 'kanban' ? (
          /* Kanban Layout */
          <section className="kanban-board">
            {['Planning', 'In Progress', 'Completed'].map((status) => {
              const statusTasks = filteredTasks.filter(t => t.status === status);
              return (
                <div key={status} className="glass rounded-3xl p-5 border border-[var(--border-color)] flex flex-col gap-4">
                  <div className="flex justify-between items-center pb-2 border-b border-[var(--border-color)]">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">{status}</span>
                    <span className="px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-[10px] font-bold">{statusTasks.length}</span>
                  </div>
                  
                  <div className="space-y-3 min-h-[400px] overflow-y-auto max-h-[600px] pr-1">
                    {statusTasks.length === 0 ? (
                      <p className="text-[10px] text-[var(--text-secondary)] text-center py-10 opacity-70">No tasks in {status}</p>
                    ) : (
                      statusTasks.map((task) => (
                        <div 
                          key={task.id}
                          className="p-4 rounded-2xl bg-white/30 dark:bg-black/30 border border-[var(--border-color)] hover:shadow-md transition-all cursor-pointer flex flex-col gap-3 group relative"
                          onClick={() => handleOpenDetails(task)}
                        >
                          <div className="flex justify-between items-start">
                            <span className="px-2 py-0.5 rounded-full bg-[rgba(var(--primary-accent-rgb),0.1)] text-[9px] text-[var(--primary-accent)] font-semibold uppercase">
                              {task.category}
                            </span>
                            <span className={`text-[9px] font-bold uppercase ${
                              task.priority === 'High' ? 'text-rose-500' : task.priority === 'Medium' ? 'text-amber-500' : 'text-blue-500'
                            }`}>
                              {task.priority}
                            </span>
                          </div>

                          <h3 className="font-semibold text-xs text-[var(--text-primary)] group-hover:text-[var(--primary-accent)] transition-colors">
                            {task.name}
                          </h3>
                          
                          <p className="text-[10px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>

                          {/* Progress bar */}
                          {task.checklist && task.checklist.length > 0 && (
                            <div className="space-y-1">
                              <div className="flex justify-between text-[8px] font-semibold text-[var(--text-secondary)]">
                                <span>Checklist</span>
                                <span>{task.progress}%</span>
                              </div>
                              <div className="w-full bg-black/5 dark:bg-white/5 h-1 rounded-full overflow-hidden">
                                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${task.progress}%` }}></div>
                              </div>
                            </div>
                          )}

                          <div className="flex justify-between items-center text-[9px] text-[var(--text-secondary)] border-t border-[var(--border-color)] pt-2 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}</span>
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              <span>{task.assignedMember}</span>
                            </span>
                          </div>

                          {/* Float Action buttons inside card */}
                          <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-all flex gap-1 bg-white/70 dark:bg-black/70 p-1 rounded-lg backdrop-blur-sm border border-[var(--border-color)]" onClick={e => e.stopPropagation()}>
                            <button onClick={() => openEditModal(task)} className="p-1 rounded text-blue-500 hover:bg-black/5" title="Edit"><Edit2 className="h-3 w-3" /></button>
                            <button onClick={() => handleDuplicateTask(task.id, task.name)} className="p-1 rounded text-amber-500 hover:bg-black/5" title="Duplicate"><Copy className="h-3 w-3" /></button>
                            {showArchived ? (
                              <button onClick={() => handleRestoreTask(task.id, task.name)} className="p-1 rounded text-emerald-500 hover:bg-black/5" title="Restore"><RotateCcw className="h-3 w-3" /></button>
                            ) : (
                              <button onClick={() => handleArchiveTask(task.id, task.name)} className="p-1 rounded text-zinc-500 hover:bg-black/5" title="Archive"><Archive className="h-3 w-3" /></button>
                            )}
                            <button onClick={() => handleDeleteTask(task.id)} className="p-1 rounded text-rose-500 hover:bg-rose-500/10" title="Delete"><Trash className="h-3 w-3" /></button>
                          </div>

                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        ) : (
          /* List Layout */
          <section className="glass rounded-3xl p-5 border border-[var(--border-color)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-color)] text-[var(--text-secondary)] uppercase text-[10px] font-semibold">
                    <th className="py-3 px-4">Task Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Assignee</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Progress</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-xs text-[var(--text-secondary)]">No matching tasks found.</td>
                    </tr>
                  ) : (
                    filteredTasks.map((task) => (
                      <tr 
                        key={task.id} 
                        className="border-b border-[var(--border-color)] hover:bg-black/[0.01] dark:hover:bg-white/[0.01] cursor-pointer"
                        onClick={() => handleOpenDetails(task)}
                      >
                        <td className="py-3.5 px-4 font-medium">{task.name}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-[rgba(var(--primary-accent-rgb),0.1)] text-[9px] text-[var(--primary-accent)] font-semibold uppercase">
                            {task.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">{task.assignedMember}</td>
                        <td className="py-3.5 px-4">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}</td>
                        <td className="py-3.5 px-4">
                          <span className={`font-semibold ${
                            task.priority === 'High' ? 'text-rose-500' : task.priority === 'Medium' ? 'text-amber-500' : 'text-blue-500'
                          }`}>{task.priority}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-md bg-black/5 text-[9px] font-bold">{task.status}</span>
                        </td>
                        <td className="py-3.5 px-4 w-32">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-black/5 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${task.progress}%` }}></div>
                            </div>
                            <span>{task.progress}%</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right" onClick={e => e.stopPropagation()}>
                          <div className="flex gap-1 justify-end">
                            <button onClick={() => openEditModal(task)} className="p-1.5 rounded hover:bg-black/5"><Edit2 className="h-3.5 w-3.5 text-blue-500" /></button>
                            {showArchived ? (
                              <button onClick={() => handleRestoreTask(task.id, task.name)} className="p-1.5 rounded hover:bg-black/5" title="Restore"><RotateCcw className="h-3.5 w-3.5 text-emerald-500" /></button>
                            ) : (
                              <button onClick={() => handleArchiveTask(task.id, task.name)} className="p-1.5 rounded hover:bg-black/5" title="Archive"><Archive className="h-3.5 w-3.5 text-zinc-500" /></button>
                            )}
                            <button onClick={() => handleDeleteTask(task.id)} className="p-1.5 rounded hover:bg-rose-500/10"><Trash className="h-3.5 w-3.5 text-rose-500" /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

      </main>

      {/* Task Creation / Editing Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-xl glass-premium border border-[var(--border-color)] rounded-3xl p-5 sm:p-6 shadow-2xl text-xs max-h-[90vh] overflow-y-auto w-full mx-4 sm:mx-0">
            <h2 className="text-lg font-display font-semibold mb-4 bg-gradient-to-r from-[var(--primary-accent)] to-[#D4AF37] bg-clip-text text-transparent">
              {editingTask ? 'Edit Wedding Task' : 'Create Custom Task'}
            </h2>
            
            <form onSubmit={handleSaveTask} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Task Name</label>
                <input
                  type="text"
                  required
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="e.g. Schedule Catering Plated Tasting session"
                  className="w-full h-10 px-3.5 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Description</label>
                <textarea
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Describe scope, details, or contacts..."
                  className="w-full h-20 p-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Category</label>
                  <select
                    value={taskCategory}
                    onChange={(e) => setTaskCategory(e.target.value)}
                    className="w-full h-10 px-2 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full h-10 px-2 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Status</label>
                  <select
                    value={taskStatus}
                    onChange={(e) => setTaskStatus(e.target.value)}
                    className="w-full h-10 px-2 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Due Date</label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full h-10 px-2 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Assignee</label>
                  <input
                    type="text"
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Budget Allocation</label>
                  <input
                    type="number"
                    value={taskBudget}
                    onChange={(e) => setTaskBudget(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Checklist Items</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newChecklistItem}
                    onChange={(e) => setNewChecklistItem(e.target.value)}
                    placeholder="Add step item..."
                    className="flex-1 h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newChecklistItem.trim()) return;
                      setTaskChecklist([...taskChecklist, { id: 'cl-' + Date.now(), text: newChecklistItem, completed: false }]);
                      setNewChecklistItem('');
                    }}
                    className="px-3.5 h-10 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white flex items-center justify-center cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1.5 max-h-24 overflow-y-auto">
                  {taskChecklist.map((item, idx) => (
                    <div key={item.id} className="flex justify-between items-center bg-black/5 dark:bg-white/5 p-2 rounded-lg">
                      <span className="text-[10px]">{item.text}</span>
                      <button 
                        type="button" 
                        onClick={() => setTaskChecklist(taskChecklist.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:underline font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Tags (comma separated)</label>
                <input
                  type="text"
                  value={taskTags}
                  onChange={(e) => setTaskTags(e.target.value)}
                  placeholder="decor, flowers, centerpiece"
                  className="w-full h-10 px-3.5 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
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
                  Save Task
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Task Details and Comments Modal */}
      {detailsOpen && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-xl glass-premium border border-[var(--border-color)] rounded-3xl p-6 shadow-2xl animate-fade-in text-xs max-h-[95vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="px-2 py-0.5 rounded-full bg-[rgba(var(--primary-accent-rgb),0.1)] text-[9px] text-[var(--primary-accent)] font-semibold uppercase">
                  {selectedTask.category}
                </span>
                <h2 className="text-lg font-display font-semibold mt-1">{selectedTask.name}</h2>
              </div>
              <button 
                onClick={() => setDetailsOpen(false)} 
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold"
              >
                Close
              </button>
            </div>

            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mb-4">
              {selectedTask.description || 'No description provided.'}
            </p>

            <div className="grid grid-cols-2 gap-4 bg-black/5 dark:bg-white/5 p-3 rounded-2xl mb-6">
              <div>
                <span className="text-[9px] uppercase text-[var(--text-secondary)]">Assigned Member:</span>
                <p className="font-semibold mt-0.5">{selectedTask.assignedMember}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase text-[var(--text-secondary)]">Due Date:</span>
                <p className="font-semibold mt-0.5">{selectedTask.dueDate ? new Date(selectedTask.dueDate).toLocaleDateString() : 'None'}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase text-[var(--text-secondary)]">Priority Status:</span>
                <p className="font-semibold mt-0.5">{selectedTask.priority}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase text-[var(--text-secondary)]">Phase Location:</span>
                <p className="font-semibold mt-0.5">{selectedTask.weddingPhase}</p>
              </div>
            </div>

            {/* Checklist progress */}
            <div className="space-y-3 mb-6">
              <h3 className="font-semibold uppercase tracking-wider text-[var(--text-secondary)] text-[10px]">Action Checklist</h3>
              {(!selectedTask.checklist || selectedTask.checklist.length === 0) ? (
                <p className="text-[10px] text-[var(--text-secondary)] opacity-60">No items on checklist.</p>
              ) : (
                <div className="space-y-2">
                  {selectedTask.checklist.map((item, idx) => (
                    <div 
                      key={item.id}
                      onClick={() => toggleChecklistItem(selectedTask, idx)}
                      className="flex items-center gap-3 p-2.5 rounded-xl border border-[var(--border-color)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                    >
                      <input 
                        type="checkbox" 
                        checked={item.completed} 
                        readOnly 
                        className="h-4 w-4 rounded border-gray-300 text-[var(--primary-accent)] focus:ring-[var(--primary-accent)]" 
                      />
                      <span className={`text-[10px] ${item.completed ? 'line-through text-[var(--text-secondary)] opacity-70' : 'font-medium'}`}>
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comments Feed */}
            <div className="space-y-4 border-t border-[var(--border-color)] pt-4">
              <h3 className="font-semibold uppercase tracking-wider text-[var(--text-secondary)] text-[10px]">Collaboration Comments</h3>
              
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <p className="text-[10px] text-[var(--text-secondary)] py-4 text-center">No comments posted yet. Leave a note!</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="bg-black/5 dark:bg-white/5 p-3 rounded-2xl">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-[10px]">{c.user}</span>
                        <span className="text-[9px] text-[var(--text-secondary)]">
                          {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[10px] leading-relaxed text-[var(--text-primary)]">{c.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Comment submission form */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type a collaborative response..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-grow h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                />
                <button
                  onClick={handlePostComment}
                  className="px-4 py-2 bg-[var(--primary-accent)] text-white text-xs font-semibold rounded-xl hover:scale-[1.01] transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Send</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
