'use client';

import React, { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import { 
  Users, 
  Plus, 
  Search, 
  Download, 
  Trash, 
  Edit2, 
  CheckCircle2, 
  HelpCircle, 
  XCircle,
  QrCode,
  UtensilsCrossed,
  Info
} from 'lucide-react';

interface Guest {
  id: string;
  name: string;
  phone: string;
  email: string;
  familyGroup: string;
  mealPreference: string;
  invitationStatus: string;
  rsvpStatus: string;
  tableAssignment: string;
  qrCode: string;
}

const GROUPS = ['Bride Family', 'Groom Family', 'Friends', 'VIP Guests', 'Others'];
const MEALS = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Gluten-Free'];
const RSVPS = ['Yes', 'No', 'Pending'];
const TABLES = ['Table 1 - Royal Orchid', 'Table 2 - Jasmine', 'Table 5 - Lavender', 'Unassigned'];

export default function GuestManagementPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState('');
  const [filterRSVP, setFilterRSVP] = useState('');

  // Form Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestGroup, setGuestGroup] = useState('Bride Family');
  const [guestMeal, setGuestMeal] = useState('Vegetarian');
  const [guestInvite, setGuestInvite] = useState('Sent');
  const [guestRSVP, setGuestRSVP] = useState('Pending');
  const [guestTable, setGuestTable] = useState('Unassigned');

  // Ticket Modal state
  const [ticketOpen, setTicketOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);

  useEffect(() => {
    fetchGuests();
  }, []);

  const fetchGuests = async () => {
    const token = localStorage.getItem('everafter-token');
    try {
      const res = await fetch('http://localhost:5000/api/guests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setGuests(data);
      }
    } catch (e) {
      console.error(e);
      // Fallback mock storage
      const mockStr = localStorage.getItem('everafter-mock-guests');
      if (mockStr) {
        setGuests(JSON.parse(mockStr));
      } else {
        const defaultMock = [
          { id: 'g-1', name: 'David Sterling', phone: '+1 415-555-0192', email: 'sterling@example.com', familyGroup: 'Bride Family', mealPreference: 'Non-Vegetarian', invitationStatus: 'Sent', rsvpStatus: 'Yes', tableAssignment: 'Table 1 - Royal Orchid', qrCode: 'GUEST-STERLING-001' },
          { id: 'g-2', name: 'Nikhil Sharma', phone: '+91 98765 43210', email: 'nikhil@example.com', familyGroup: 'Groom Family', mealPreference: 'Vegetarian', invitationStatus: 'Sent', rsvpStatus: 'Yes', tableAssignment: 'Table 2 - Jasmine', qrCode: 'GUEST-SHARMA-002' },
          { id: 'g-3', name: 'Aria Montgomery', phone: '+1 650-555-3211', email: 'aria@example.com', familyGroup: 'Friends', mealPreference: 'Vegan', invitationStatus: 'Sent', rsvpStatus: 'Pending', tableAssignment: 'Unassigned', qrCode: 'GUEST-ARIA-003' }
        ];
        localStorage.setItem('everafter-mock-guests', JSON.stringify(defaultMock));
        setGuests(defaultMock);
      }
    }
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('everafter-token');
    
    const payload = {
      name: guestName,
      phone: guestPhone,
      email: guestEmail,
      familyGroup: guestGroup,
      mealPreference: guestMeal,
      invitationStatus: guestInvite,
      rsvpStatus: guestRSVP,
      tableAssignment: guestTable,
    };

    try {
      let res;
      if (editingGuest) {
        res = await fetch(`http://localhost:5000/api/guests/${editingGuest.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('http://localhost:5000/api/guests', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setModalOpen(false);
        resetForm();
        fetchGuests();
      }
    } catch (e) {
      const mockStr = localStorage.getItem('everafter-mock-guests') || '[]';
      let mockList = JSON.parse(mockStr);
      if (editingGuest) {
        mockList = mockList.map((g: any) => g.id === editingGuest.id ? { ...g, ...payload } : g);
      } else {
        mockList.push({
          id: 'mock-g-' + Date.now(),
          ...payload,
          qrCode: `GUEST-${guestName.toUpperCase().replace(/\s+/g, '-')}-${Math.floor(100 + Math.random() * 900)}`
        });
      }
      localStorage.setItem('everafter-mock-guests', JSON.stringify(mockList));
      setModalOpen(false);
      resetForm();
      fetchGuests();
    }
  };

  const handleDeleteGuest = async (id: string) => {
    const token = localStorage.getItem('everafter-token');
    try {
      await fetch(`http://localhost:5000/api/guests/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchGuests();
    } catch (e) {
      const existing = JSON.parse(localStorage.getItem('everafter-mock-guests') || '[]');
      localStorage.setItem('everafter-mock-guests', JSON.stringify(existing.filter((g: any) => g.id !== id)));
      fetchGuests();
    }
  };

  const handleExportCSV = () => {
    const token = localStorage.getItem('everafter-token');
    window.open(`http://localhost:5000/api/guests/export?token=${token}`, '_blank');
  };

  const openAddModal = () => {
    setEditingGuest(null);
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    setGuestGroup('Friends');
    setGuestMeal('Vegetarian');
    setGuestInvite('Sent');
    setGuestRSVP('Pending');
    setGuestTable('Unassigned');
    setModalOpen(true);
  };

  const openEditModal = (g: Guest) => {
    setEditingGuest(g);
    setGuestName(g.name);
    setGuestPhone(g.phone);
    setGuestEmail(g.email);
    setGuestGroup(g.familyGroup);
    setGuestMeal(g.mealPreference);
    setGuestInvite(g.invitationStatus);
    setGuestRSVP(g.rsvpStatus);
    setGuestTable(g.tableAssignment);
    setModalOpen(true);
  };

  const resetForm = () => {
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    setGuestGroup('Friends');
    setGuestMeal('Vegetarian');
    setGuestInvite('Sent');
    setGuestRSVP('Pending');
    setGuestTable('Unassigned');
  };

  // RSVP aggregate stats
  const totalCount = guests.length;
  const yesCount = guests.filter(g => g.rsvpStatus === 'Yes').length;
  const noCount = guests.filter(g => g.rsvpStatus === 'No').length;
  const pendingCount = guests.filter(g => g.rsvpStatus === 'Pending').length;

  const filteredGuests = guests.filter((g) => {
    const matchesSearch = g.name.toLowerCase().includes(searchQuery.toLowerCase()) || g.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGroup = filterGroup ? g.familyGroup === filterGroup : true;
    const matchesRSVP = filterRSVP ? g.rsvpStatus === filterRSVP : true;
    return matchesSearch && matchesGroup && matchesRSVP;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-6 sm:space-y-8">
        
        {/* Title actions */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-semibold">Wedding Guest List</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Manage invites, RSVP details, dietary requirements, and tickets</p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={handleExportCSV}
              className="flex-1 md:flex-initial px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all bg-white/20 dark:bg-black/20"
            >
              <Download className="h-4.5 w-4.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={openAddModal}
              className="flex-1 md:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md hover:scale-[1.01] transition-all cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" />
              <span>Add Guest</span>
            </button>
          </div>
        </section>

        {/* Aggregate RSVP widgets */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="glass rounded-2xl p-4 border border-[var(--border-color)] flex items-center justify-between">
            <div>
              <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider">Total Guests</span>
              <p className="text-2xl font-bold font-sans mt-0.5">{totalCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="glass rounded-2xl p-4 border border-[var(--border-color)] flex items-center justify-between">
            <div>
              <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider">RSVP Yes</span>
              <p className="text-2xl font-bold font-sans mt-0.5 text-emerald-500">{yesCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>

          <div className="glass rounded-2xl p-4 border border-[var(--border-color)] flex items-center justify-between">
            <div>
              <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider">RSVP No</span>
              <p className="text-2xl font-bold font-sans mt-0.5 text-rose-500">{noCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500">
              <XCircle className="h-5 w-5" />
            </div>
          </div>

          <div className="glass rounded-2xl p-4 border border-[var(--border-color)] flex items-center justify-between">
            <div>
              <span className="text-[9px] uppercase font-semibold text-[var(--text-secondary)] tracking-wider">Pending RSVP</span>
              <p className="text-2xl font-bold font-sans mt-0.5 text-amber-500">{pendingCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
              <HelpCircle className="h-5 w-5" />
            </div>
          </div>

        </section>

        {/* Filters */}
        <section className="glass rounded-2xl p-3 sm:p-4 border border-[var(--border-color)] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Search guests by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--primary-accent)]"
            />
          </div>

          <select
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 text-xs focus:outline-none"
          >
            <option value="">All Family Groups</option>
            {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
          </select>

          <select
            value={filterRSVP}
            onChange={(e) => setFilterRSVP(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 text-xs focus:outline-none"
          >
            <option value="">All RSVP Statuses</option>
            {RSVPS.map(r => <option key={r} value={r}>RSVP: {r}</option>)}
          </select>
        </section>

        {/* Guests details table listings */}
        <section className="glass rounded-3xl p-4 sm:p-6 border border-[var(--border-color)] overflow-hidden">
          <div className="table-responsive">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-[var(--text-secondary)] uppercase text-[10px] font-semibold">
                  <th className="py-3 px-4">Guest Name</th>
                  <th className="py-3 px-4">Group</th>
                  <th className="py-3 px-4">Contact Detail</th>
                  <th className="py-3 px-4">Meal Choice</th>
                  <th className="py-3 px-4">Invite Sent</th>
                  <th className="py-3 px-4">RSVP Status</th>
                  <th className="py-3 px-4">Table</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-xs text-[var(--text-secondary)]">No guests found matching filters.</td>
                  </tr>
                ) : (
                  filteredGuests.map((g) => (
                    <tr key={g.id} className="border-b border-[var(--border-color)] hover:bg-black/[0.01] dark:hover:bg-white/[0.01]">
                      <td className="py-3.5 px-4 font-bold flex items-center gap-2">
                        <span>{g.name}</span>
                        <button 
                          onClick={() => { setSelectedGuest(g); setTicketOpen(true); }}
                          className="text-[var(--text-secondary)] hover:text-[var(--primary-accent)]"
                          title="View Digital Seating Pass"
                        >
                          <QrCode className="h-4 w-4" />
                        </button>
                      </td>
                      <td className="py-3.5 px-4">{g.familyGroup}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col text-[10px]">
                          <span>{g.email}</span>
                          <span className="text-[9px] text-[var(--text-secondary)]">{g.phone}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1">
                          <UtensilsCrossed className="h-3 w-3 text-[var(--text-secondary)]" />
                          <span>{g.mealPreference}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4">{g.invitationStatus}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                          g.rsvpStatus === 'Yes' 
                            ? 'bg-emerald-500/15 text-emerald-600' 
                            : g.rsvpStatus === 'No' 
                              ? 'bg-rose-500/15 text-rose-600' 
                              : 'bg-amber-500/15 text-amber-600'
                        }`}>{g.rsvpStatus}</span>
                      </td>
                      <td className="py-3.5 px-4 font-medium">{g.tableAssignment}</td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex gap-1 justify-end">
                          <button onClick={() => openEditModal(g)} className="p-1.5 rounded hover:bg-black/5" title="Edit"><Edit2 className="h-3.5 w-3.5 text-blue-500" /></button>
                          <button onClick={() => handleDeleteGuest(g.id)} className="p-1.5 rounded hover:bg-rose-500/10" title="Delete"><Trash className="h-3.5 w-3.5 text-rose-500" /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* Add / Edit Guest Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md glass-premium border border-[var(--border-color)] rounded-3xl p-6 shadow-2xl animate-fade-in text-xs max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-display font-semibold mb-4 bg-gradient-to-r from-[var(--primary-accent)] to-[#D4AF37] bg-clip-text text-transparent">
              {editingGuest ? 'Edit Guest Details' : 'Add Wedding Guest'}
            </h2>
            <form onSubmit={handleSaveGuest} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Guest Name</label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Duke Sterling"
                  className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Email Address</label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Family Group</label>
                  <select
                    value={guestGroup}
                    onChange={(e) => setGuestGroup(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Meal Choice</label>
                  <select
                    value={guestMeal}
                    onChange={(e) => setGuestMeal(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    {MEALS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Invite Sent</label>
                  <select
                    value={guestInvite}
                    onChange={(e) => setGuestInvite(e.target.value)}
                    className="w-full h-11 px-2 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Sent">Sent</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">RSVP Status</label>
                  <select
                    value={guestRSVP}
                    onChange={(e) => setGuestRSVP(e.target.value)}
                    className="w-full h-11 px-2 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    {RSVPS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Table Assignment</label>
                  <select
                    value={guestTable}
                    onChange={(e) => setGuestTable(e.target.value)}
                    className="w-full h-11 px-2 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    {TABLES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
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
                  Save Guest
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Seating Ticket QR Popup */}
      {ticketOpen && selectedGuest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm glass-premium border border-[var(--border-color)] rounded-3xl p-6 shadow-2xl animate-fade-in text-xs text-center flex flex-col items-center">
            
            <div className="w-full flex justify-between items-center mb-4 border-b border-[var(--border-color)] pb-3">
              <span className="text-[9px] uppercase tracking-wider font-semibold text-[var(--text-secondary)]">Premium Seating Ticket</span>
              <button 
                onClick={() => setTicketOpen(false)} 
                className="text-[10px] text-rose-500 font-semibold hover:underline"
              >
                Close
              </button>
            </div>

            <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-[#B76E79] to-[#D4AF37] flex items-center justify-center shadow-md mb-3 animate-float">
              <Users className="h-6 w-6 text-white" />
            </div>

            <h3 className="font-display font-semibold text-lg">{selectedGuest.name}</h3>
            <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">{selectedGuest.familyGroup}</p>

            {/* Premium Custom SVG QR code */}
            <div className="my-6 p-4 bg-white rounded-2xl border border-[var(--border-color)] shadow-sm">
              <svg className="w-32 h-32 text-zinc-900 mx-auto" viewBox="0 0 100 100" fill="currentColor">
                {/* Visual grid layout simulating a real QR */}
                <rect x="0" y="0" width="20" height="20" />
                <rect x="5" y="5" width="10" height="10" fill="white" />
                <rect x="0" y="80" width="20" height="20" />
                <rect x="5" y="85" width="10" height="10" fill="white" />
                <rect x="80" y="0" width="20" height="20" />
                <rect x="85" y="5" width="10" height="10" fill="white" />
                
                {/* Random QR elements */}
                <rect x="30" y="5" width="10" height="5" />
                <rect x="45" y="10" width="5" height="15" />
                <rect x="60" y="0" width="10" height="10" />
                <rect x="5" y="30" width="15" height="5" />
                <rect x="25" y="40" width="30" height="5" />
                <rect x="80" y="30" width="15" height="15" />
                <rect x="10" y="55" width="5" height="20" />
                <rect x="40" y="50" width="20" height="20" />
                <rect x="75" y="55" width="10" height="10" />
                <rect x="30" y="80" width="15" height="5" />
                <rect x="55" y="85" width="20" height="10" />
              </svg>
              <div className="text-[8px] uppercase tracking-wider font-semibold text-zinc-500 mt-2">
                Code ID: {selectedGuest.qrCode}
              </div>
            </div>

            <div className="w-full bg-black/5 dark:bg-white/5 p-3.5 rounded-2xl space-y-1.5 text-left border border-[var(--border-color)]">
              <div className="flex justify-between">
                <span className="text-[9px] text-[var(--text-secondary)] uppercase">Seating Table:</span>
                <span className="font-semibold text-indigo-500">{selectedGuest.tableAssignment}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[9px] text-[var(--text-secondary)] uppercase">Dietary Choice:</span>
                <span className="font-semibold">{selectedGuest.mealPreference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[9px] text-[var(--text-secondary)] uppercase">Attendance Status:</span>
                <span className="font-semibold text-emerald-500">{selectedGuest.rsvpStatus}</span>
              </div>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
}
