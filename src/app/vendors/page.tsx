'use client';

import React, { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import CinematicBackground from '../../components/CinematicBackground';
import { 
  Briefcase, 
  Plus, 
  Trash, 
  Globe, 
  Phone, 
  Mail, 
  FileText, 
  Calendar,
  MessageSquare,
  Sparkles,
  Info,
  DollarSign
} from 'lucide-react';

interface Vendor {
  id: string;
  name: string;
  category: string;
  phone: string;
  email: string;
  website: string;
  paymentStatus: string;
  bookingDate: string;
  budgetAmount: number;
  paidAmount: number;
  contract: string;
  reviews: string;
  notes: string;
}

const CATEGORIES = [
  'Florist', 'Venue', 'Photographer', 'Videographer', 'Decorator', 'DJ', 'Caterer', 'Makeup Artist', 'Hotels', 'Others'
];

const PAYMENT_STATUSES = ['Pending', 'Paid Deposit', 'Fully Paid'];

export default function VendorManagementPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);

  // Form states
  const [vName, setVName] = useState('');
  const [vCategory, setVCategory] = useState('Florist');
  const [vPhone, setVPhone] = useState('');
  const [vEmail, setVEmail] = useState('');
  const [vWebsite, setVWebsite] = useState('');
  const [vPayment, setVPayment] = useState('Pending');
  const [vDate, setVDate] = useState('');
  const [vBudget, setVBudget] = useState('100000');
  const [vPaid, setVPaid] = useState('0');
  const [vContract, setVContract] = useState('');
  const [vReviews, setVReviews] = useState('');
  const [vNotes, setVNotes] = useState('');

  // Upload mockup state
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    const token = localStorage.getItem('everafter-token');
    try {
      const res = await fetch('http://localhost:5000/api/vendors', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setVendors(data);
      }
    } catch (e) {
      console.error(e);
      // Fallback local storage mockup
      const mockStr = localStorage.getItem('everafter-mock-vendors');
      if (mockStr) {
        setVendors(JSON.parse(mockStr));
      } else {
        const defaultMock = [
          { id: 'v-1', name: 'Luxe Floral Designs', phone: '+1 800-555-FLOW', email: 'contact@luxeflorals.com', website: 'luxeflorals.com', category: 'Florist', paymentStatus: 'Paid Deposit', bookingDate: '2025-11-20', budgetAmount: 120000, paidAmount: 40000, contract: 'contract_floral.pdf', reviews: '⭐️ 4.9 (Excellent staging)', notes: 'White roses and eucalyptus focus.' },
          { id: 'v-2', name: 'Royal Palace Grounds', phone: '+1 800-555-PALACE', email: 'events@royalvenue.com', website: 'royalvenue.com', category: 'Venue', paymentStatus: 'Fully Paid', bookingDate: '2025-12-01', budgetAmount: 850000, paidAmount: 850000, contract: 'venue_invoice.pdf', reviews: '⭐️ 5.0 (Brilliant ballroom)', notes: 'Includes prep rooms.' }
        ];
        localStorage.setItem('everafter-mock-vendors', JSON.stringify(defaultMock));
        setVendors(defaultMock);
      }
    }
  };

  const handleSaveVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('everafter-token');

    const payload = {
      name: vName,
      category: vCategory,
      phone: vPhone,
      email: vEmail,
      website: vWebsite,
      paymentStatus: vPayment,
      bookingDate: vDate,
      budgetAmount: Number(vBudget) || 0,
      paidAmount: Number(vPaid) || 0,
      contract: vContract || 'unsigned_contract.pdf',
      reviews: vReviews,
      notes: vNotes
    };

    try {
      let res;
      if (editingVendor) {
        res = await fetch(`http://localhost:5000/api/vendors/${editingVendor.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('http://localhost:5000/api/vendors', {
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
        fetchVendors();
      }
    } catch (e) {
      const mockStr = localStorage.getItem('everafter-mock-vendors') || '[]';
      let mockList = JSON.parse(mockStr);
      if (editingVendor) {
        mockList = mockList.map((v: any) => v.id === editingVendor.id ? { ...v, ...payload } : v);
      } else {
        mockList.push({
          id: 'mock-v-' + Date.now(),
          ...payload
        });
      }
      localStorage.setItem('everafter-mock-vendors', JSON.stringify(mockList));
      setModalOpen(false);
      resetForm();
      fetchVendors();
    }
  };

  const handleDeleteVendor = async (id: string) => {
    const token = localStorage.getItem('everafter-token');
    try {
      await fetch(`http://localhost:5000/api/vendors/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchVendors();
    } catch (e) {
      const existing = JSON.parse(localStorage.getItem('everafter-mock-vendors') || '[]');
      localStorage.setItem('everafter-mock-vendors', JSON.stringify(existing.filter((v: any) => v.id !== id)));
      fetchVendors();
    }
  };

  // Mock Upload Contract Invoice document
  const handleMockUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setIsUploading(true);

    setTimeout(() => {
      setVContract(file.name);
      setIsUploading(false);
    }, 1500); // Simulate network latency
  };

  const openAddModal = () => {
    setEditingVendor(null);
    setVName('');
    setVCategory('Florist');
    setVPhone('');
    setVEmail('');
    setVWebsite('');
    setVPayment('Pending');
    setVDate('');
    setVBudget('100000');
    setVPaid('0');
    setVContract('');
    setVReviews('');
    setVNotes('');
    setModalOpen(true);
  };

  const openEditModal = (v: Vendor) => {
    setEditingVendor(v);
    setVName(v.name);
    setVCategory(v.category);
    setVPhone(v.phone);
    setVEmail(v.email);
    setVWebsite(v.website);
    setVPayment(v.paymentStatus);
    setVDate(v.bookingDate || '');
    setVBudget(v.budgetAmount.toString());
    setVPaid(v.paidAmount.toString());
    setVContract(v.contract);
    setVReviews(v.reviews);
    setVNotes(v.notes);
    setModalOpen(true);
  };

  const resetForm = () => {
    setVName('');
    setVPhone('');
    setVEmail('');
    setVWebsite('');
    setVPayment('Pending');
    setVDate('');
    setVBudget('100000');
    setVPaid('0');
    setVContract('');
    setVReviews('');
    setVNotes('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background-base)] text-[var(--text-primary)]">
      <CinematicBackground />
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10 space-y-6 sm:space-y-8">
        
        {/* Title action */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-semibold">Vendor Coordination</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Manage details, agreements, reviews, and bookings for services</p>
          </div>
          <button
            onClick={openAddModal}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B76E79] to-[#D4AF37] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md hover:scale-[1.01] transition-all cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Book New Vendor</span>
          </button>
        </section>

        {/* Vendors Directory grid list */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {vendors.length === 0 ? (
            <div className="md:col-span-2 glass rounded-3xl p-12 text-center text-xs text-[var(--text-secondary)] border border-[var(--border-color)]">
              No vendors added. Book your venue, florist, or caterer to begin!
            </div>
          ) : (
            vendors.map((vendor) => (
              <div key={vendor.id} className="glass rounded-3xl p-6 border border-[var(--border-color)] flex flex-col justify-between hover:shadow-md transition-all relative group">
                
                {/* Category label badge */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="px-2 py-0.5 rounded-full bg-[rgba(var(--primary-accent-rgb),0.1)] text-[9px] text-[var(--primary-accent)] font-semibold uppercase">
                      {vendor.category}
                    </span>
                    <h3 className="text-base font-display font-semibold mt-1.5">{vendor.name}</h3>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    vendor.paymentStatus === 'Fully Paid' 
                      ? 'bg-emerald-500/15 text-emerald-500' 
                      : vendor.paymentStatus === 'Paid Deposit' 
                        ? 'bg-blue-500/15 text-blue-500' 
                        : 'bg-amber-500/15 text-amber-500'
                  }`}>
                    {vendor.paymentStatus}
                  </span>
                </div>

                {/* Body details list */}
                <div className="space-y-2 mt-2">
                  <div className="flex items-center gap-2.5 text-[10px]">
                    <Phone className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <span>{vendor.phone || 'No phone number'}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[10px]">
                    <Mail className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <span>{vendor.email || 'No email address'}</span>
                  </div>
                  {vendor.website && (
                    <div className="flex items-center gap-2.5 text-[10px] text-[var(--primary-accent)] hover:underline">
                      <Globe className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                      <a href={`https://${vendor.website}`} target="_blank" rel="noopener noreferrer">{vendor.website}</a>
                    </div>
                  )}
                  <div className="flex items-center gap-2.5 text-[10px]">
                    <Calendar className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <span>Booked: {vendor.bookingDate ? new Date(vendor.bookingDate).toLocaleDateString() : 'TBD'}</span>
                  </div>
                </div>

                <div className="my-4 p-3 bg-black/5 dark:bg-white/5 rounded-2xl flex justify-between text-[10px] items-center">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-[var(--text-secondary)] uppercase">Total Cost</span>
                    <span className="font-bold text-[var(--text-primary)]">₹{(vendor.budgetAmount).toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[9px] text-[var(--text-secondary)] uppercase">Paid Balance</span>
                    <span className="font-bold text-emerald-500">₹{(vendor.paidAmount).toLocaleString()}</span>
                  </div>
                </div>

                {vendor.reviews && (
                  <div className="text-[10px] italic text-[var(--text-secondary)] border-l-2 border-[var(--primary-accent)] pl-2.5 mb-4">
                    {vendor.reviews}
                  </div>
                )}

                {/* Contract file badge */}
                <div className="flex items-center justify-between text-[10px] border-t border-[var(--border-color)] pt-3.5 mt-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                    <FileText className="h-4 w-4 text-[var(--primary-accent)]" />
                    <span className="truncate max-w-[140px]">{vendor.contract}</span>
                  </span>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => openEditModal(vendor)}
                      className="px-2.5 py-1 rounded bg-[rgba(var(--primary-accent-rgb),0.05)] hover:bg-[rgba(var(--primary-accent-rgb),0.1)] text-[10px] font-semibold text-[var(--primary-accent)] cursor-pointer"
                    >
                      Update
                    </button>
                    <button 
                      onClick={() => handleDeleteVendor(vendor.id)}
                      className="p-1 rounded hover:bg-rose-500/10 text-rose-500 cursor-pointer"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                </div>

              </div>
            ))
          )}
        </section>

      </main>

      {/* Booking Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md glass-premium border border-[var(--border-color)] rounded-3xl p-6 shadow-2xl animate-fade-in text-xs max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-display font-semibold mb-4 bg-gradient-to-r from-[var(--primary-accent)] to-[#D4AF37] bg-clip-text text-transparent">
              {editingVendor ? 'Update Vendor Booking' : 'Book Vendor Service'}
            </h2>
            <form onSubmit={handleSaveVendor} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Vendor Name</label>
                  <input
                    type="text"
                    required
                    value={vName}
                    onChange={(e) => setVName(e.target.value)}
                    placeholder="e.g. Grand Feast Catering"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Category</label>
                  <select
                    value={vCategory}
                    onChange={(e) => setVCategory(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={vPhone}
                    onChange={(e) => setVPhone(e.target.value)}
                    placeholder="+1 800-555..."
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Email Address</label>
                  <input
                    type="email"
                    required
                    value={vEmail}
                    onChange={(e) => setVEmail(e.target.value)}
                    placeholder="cater@feast.com"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Website</label>
                  <input
                    type="text"
                    value={vWebsite}
                    onChange={(e) => setVWebsite(e.target.value)}
                    placeholder="feastcatering.com"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Booking Date</label>
                  <input
                    type="date"
                    value={vDate}
                    onChange={(e) => setVDate(e.target.value)}
                    className="w-full h-11 px-2 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Total Contract (₹)</label>
                  <input
                    type="number"
                    required
                    value={vBudget}
                    onChange={(e) => setVBudget(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Paid Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={vPaid}
                    onChange={(e) => setVPaid(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Payment Status</label>
                <select
                  value={vPayment}
                  onChange={(e) => setVPayment(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                >
                  {PAYMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* PDF upload zone mockup */}
              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Upload Contract agreement / Invoice PDF</label>
                <div className="flex items-center gap-3 p-3 border border-dashed border-[var(--border-color)] rounded-xl bg-white/5 dark:bg-black/5 relative">
                  <FileText className="h-6 w-6 text-[var(--primary-accent)]" />
                  <div className="flex-1">
                    <span className="font-semibold block text-[10px]">{vContract || 'Select PDF Contract'}</span>
                    <span className="text-[9px] text-[var(--text-secondary)]">{isUploading ? 'Uploading to cloud...' : 'Click to select invoice pdf'}</span>
                  </div>
                  <input 
                    type="file" 
                    accept=".pdf,.docx,.doc" 
                    onChange={handleMockUpload} 
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Reviews / Quotes</label>
                <input
                  type="text"
                  value={vReviews}
                  onChange={(e) => setVReviews(e.target.value)}
                  placeholder="e.g. ⭐️ 4.9 (Highly recommended for wedding stages)"
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Private Notes</label>
                <textarea
                  value={vNotes}
                  onChange={(e) => setVNotes(e.target.value)}
                  placeholder="Items list details, soundcheck permit constraints..."
                  className="w-full h-20 p-3 rounded-xl border border-[var(--border-color)] bg-white/10 dark:bg-black/10 focus:outline-none resize-none"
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
                  Save Vendor
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
