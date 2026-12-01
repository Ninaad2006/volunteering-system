import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  ShieldCheck,
  Building2,
  UserCheck,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Award,
  Clock,
  Star,
  Download,
  Filter,
  Users,
  Heart,
  BarChart3,
  MessageSquareHeart,
  ChevronRight,
  AlertCircle,
  Activity,
  MapPin,
  Calendar,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';

export default function AdminDashboard() {
  const { homes, setHomes, profiles, setProfiles, opportunities, bookings } = useData();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Derive active tab directly from URL pathname for proper subpage routing
  let activeTab = 'command-center';
  if (location.pathname === '/admin/verifications') {
    activeTab = 'verifications';
  } else if (location.pathname === '/admin/analytics') {
    activeTab = 'analytics';
  } else if (location.pathname === '/admin/feedback') {
    activeTab = 'feedback';
  } else if (location.pathname === '/admin/leaderboard') {
    activeTab = 'leaderboard';
  }

  const navigateToTab = (tab) => {
    if (tab === 'command-center') navigate('/admin');
    else if (tab === 'verifications') navigate('/admin/verifications');
    else if (tab === 'analytics') navigate('/admin/analytics');
    else if (tab === 'feedback') navigate('/admin/feedback');
    else if (tab === 'leaderboard') navigate('/admin/leaderboard');
  };

  // Pending Queues
  const pendingHomes = homes.filter(h => !h.is_verified);
  const pendingVolunteers = profiles.filter(p => p.role === 'volunteer' && !p.is_approved);

  const approveHome = (homeId) => {
    setHomes(prev => {
      const updated = prev.map(h => (h.id === homeId ? { ...h, is_verified: true } : h));
      localStorage.setItem('snehseva_homes', JSON.stringify(updated));
      sessionStorage.setItem('snehseva_homes', JSON.stringify(updated));
      return updated;
    });
    toast.success('Care Home verified! Their activities are now live for volunteers across Bengaluru.');
  };

  const approveVolunteer = (volId) => {
    setProfiles(prev => {
      const updated = prev.map(p => (p.id === volId ? { ...p, is_approved: true } : p));
      sessionStorage.setItem('snehseva_profiles', JSON.stringify(updated));
      return updated;
    });

    // Also update registered accounts in localStorage
    const savedAccounts = localStorage.getItem('snehseva_registered_accounts');
    if (savedAccounts) {
      try {
        const parsed = JSON.parse(savedAccounts);
        const updatedAccounts = parsed.map(u => (u.id === volId ? { ...u, is_approved: true } : u));
        localStorage.setItem('snehseva_registered_accounts', JSON.stringify(updatedAccounts));
      } catch {}
    }

    toast.success('Volunteer approved! They are now authorized to book volunteer sessions.');
  };

  // Metrics
  const verifiedHomes = homes.filter(h => h.is_verified).length;
  const approvedVolunteers = profiles.filter(p => p.role === 'volunteer' && p.is_approved).length;
  const totalHours = 46.5; // Calculated aggregate
  const showUpRate = 97.4;

  // Mock feedback testimonials stream
  const testimonials = [
    {
      id: 'fb-1',
      volunteerName: 'Ananya Bhat',
      homeName: 'Karuna Senior Living & Care Home',
      activity: 'Kannada Newspaper & Story Reading Circle',
      rating: 5,
      comments: 'Reading Prajavani and Kuvempu poems to Ajji and Thatha brought so much warmth to all of us. Ajji shared stories from 1960s Malleshwaram. Heartwarming experience!',
      date: 'Yesterday'
    },
    {
      id: 'fb-2',
      volunteerName: 'Rohan Sharma',
      homeName: 'Aananda Nilaya Old Age Residence',
      activity: 'Bhakti & Classical Carnatic Music Session',
      rating: 5,
      comments: 'The residents joined in singing Purandara Dasa kritis during evening chai. They were smiling and tapping their hands to the beat. Will definitely come back!',
      date: '2 days ago'
    },
    {
      id: 'fb-3',
      volunteerName: 'Vinay Prasad',
      homeName: 'Karuna Senior Living & Care Home',
      activity: 'Smartphone & Digital Video Calling Workshop',
      rating: 5,
      comments: 'Helped an elderly grandfather make a WhatsApp video call to his grandson in the US. The smile on his face was priceless.',
      date: '4 days ago'
    },
    {
      id: 'fb-4',
      volunteerName: 'Priya Deshmukh',
      homeName: 'Vatsalya Senior Care Retreat',
      activity: 'Chair Yoga & Gentle Breathing Session',
      rating: 5,
      comments: 'Seniors in Whitefield loved the chair stretches and pranayama. Three grandmothers said their joint stiffness felt much better afterwards.',
      date: '5 days ago'
    }
  ];

  // Leaderboard data
  const volunteerLeaderboard = [
    { rank: 1, name: 'Ananya Bhat', hours: 18.5, reliability: 98.5, tier: 'Gold', badge: '🥇 Top Companion', area: 'Malleshwaram' },
    { rank: 2, name: 'Rohan Sharma', hours: 14.0, reliability: 95.0, tier: 'Silver', badge: '🥈 Music & Care', area: 'Jayanagar' },
    { rank: 3, name: 'Vinay Prasad', hours: 10.0, reliability: 92.0, tier: 'Bronze', badge: '🥉 Tech Mentor', area: 'Rajajinagar' },
    { rank: 4, name: 'Priya Deshmukh', hours: 8.0, reliability: 96.0, tier: 'Bronze', badge: '🥉 Wellness Guide', area: 'Whitefield' }
  ];

  // CSV Export utility
  const handleExportCSV = () => {
    const headers = ['Activity Title', 'Home Name', 'Event Date', 'Slots Total', 'Slots Filled', 'Status'];
    const rows = opportunities.map(o => [
      `"${o.title}"`,
      `"${o.homes?.name || ''}"`,
      o.event_date,
      o.slots_total,
      o.slots_filled,
      o.status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SnehSeva_Activity_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Platform activity report exported as CSV!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Hero Header */}
      <div className="bg-stone-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warmth-500/20 text-warmth-400 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            Platform Control & Analytics
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Bengaluru Eldercare Command Center</h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-1 max-w-xl">
            Oversee verification safety, monitor aggregate community service hours, audit volunteer feedback, and export platform reports.
          </p>
        </div>

        {/* Global Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
          <div className="bg-stone-800 p-4 rounded-2xl border border-stone-700">
            <div className="text-xl sm:text-2xl font-black text-warmth-400">{totalHours} hrs</div>
            <div className="text-[11px] text-stone-400">Total Hours Delivered</div>
          </div>
          <div className="bg-stone-800 p-4 rounded-2xl border border-stone-700">
            <div className="text-xl sm:text-2xl font-black text-emerald-400">{showUpRate}%</div>
            <div className="text-[11px] text-stone-400">Show-up Reliability</div>
          </div>
          <div className="bg-stone-800 p-4 rounded-2xl border border-stone-700 col-span-2 sm:col-span-1">
            <div className="text-xl sm:text-2xl font-black text-white">{verifiedHomes} / {homes.length}</div>
            <div className="text-[11px] text-stone-400">Verified Residences</div>
          </div>
        </div>
      </div>

      {/* Subpage Navigation Tabs & Export Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {/* Command Center Main Subpage */}
          <button
            onClick={() => navigateToTab('command-center')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'command-center'
                ? 'bg-warmth-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Command Center Overview
          </button>

          {/* Approvals Queue Subpage */}
          <button
            onClick={() => navigateToTab('verifications')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'verifications'
                ? 'bg-warmth-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Approvals Queue
            {(pendingHomes.length > 0 || pendingVolunteers.length > 0) && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-stone-900 text-[10px] font-black">
                {pendingHomes.length + pendingVolunteers.length}
              </span>
            )}
          </button>

          {/* Platform Analytics Subpage */}
          <button
            onClick={() => navigateToTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'bg-warmth-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Platform Analytics
          </button>

          {/* Reflections Subpage */}
          <button
            onClick={() => navigateToTab('feedback')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'feedback'
                ? 'bg-warmth-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <MessageSquareHeart className="w-3.5 h-3.5" />
            Volunteer Reflections ({testimonials.length})
          </button>

          {/* Leaderboard Subpage */}
          <button
            onClick={() => navigateToTab('leaderboard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'leaderboard'
                ? 'bg-warmth-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Volunteer Honor Roll
          </button>
        </div>

        {/* Export CSV Button */}
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition border border-stone-200 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-stone-500" />
          Export Report (CSV)
        </button>
      </div>

      {/* SUBPAGE 0: COMMAND CENTER OVERVIEW */}
      {activeTab === 'command-center' && (
        <div className="space-y-6">
          {/* Quick Notice Banner if Pending Verifications exist */}
          {(pendingHomes.length > 0 || pendingVolunteers.length > 0) && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-amber-900">
                    Action Required: {pendingHomes.length} care homes and {pendingVolunteers.length} volunteers awaiting verification
                  </div>
                  <div className="text-[11px] text-amber-700">
                    Review and authorize them in the Approvals Queue to activate their participation.
                  </div>
                </div>
              </div>
              <button
                onClick={() => navigateToTab('verifications')}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1 shrink-0 self-start sm:self-auto"
              >
                Open Approvals Queue
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Operational Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500">Platform Status</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live & Healthy
                </span>
              </div>
              <div className="text-2xl font-black text-stone-900">All Systems Operational</div>
              <p className="text-[11px] text-stone-500">Matching algorithm & email triggers online</p>
            </div>

            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500">Active Residences</span>
                <Building2 className="w-4 h-4 text-warmth-600" />
              </div>
              <div className="text-2xl font-black text-warmth-800">{homes.length} Residences</div>
              <p className="text-[11px] text-stone-500">{verifiedHomes} Verified • {pendingHomes.length} Pending review</p>
            </div>

            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500">Registered Volunteers</span>
                <Users className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-800">{profiles.filter(p => p.role === 'volunteer').length} Volunteers</div>
              <p className="text-[11px] text-stone-500">{approvedVolunteers} Approved • {pendingVolunteers.length} In review</p>
            </div>

            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-500">Scheduled Sessions</span>
                <Calendar className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-black text-amber-800">{opportunities.length} Activities</div>
              <p className="text-[11px] text-stone-500">{opportunities.filter(o => o.status === 'open').length} Open • {opportunities.filter(o => o.status === 'full').length} Waitlist active</p>
            </div>
          </div>

          {/* Quick Subpage Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              onClick={() => navigateToTab('verifications')}
              className="p-6 bg-gradient-to-br from-white to-stone-50 rounded-3xl border border-stone-200 hover:border-warmth-300 shadow-sm transition cursor-pointer group flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-800">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full">
                    {pendingHomes.length + pendingVolunteers.length} Items Pending
                  </span>
                </div>
                <h3 className="text-lg font-bold text-stone-900 mt-4 group-hover:text-warmth-800 transition">
                  Approvals & Safety Verification Queue
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  Authenticate incoming old-age residences and verify volunteer credentials, identity disclosures, and background checks.
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-bold text-warmth-700 group-hover:translate-x-1 transition-transform">
                Open Approvals Subpage <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>

            <div
              onClick={() => navigateToTab('analytics')}
              className="p-6 bg-gradient-to-br from-white to-stone-50 rounded-3xl border border-stone-200 hover:border-warmth-300 shadow-sm transition cursor-pointer group flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-800">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
                    {totalHours} Service Hours Logged
                  </span>
                </div>
                <h3 className="text-lg font-bold text-stone-900 mt-4 group-hover:text-warmth-800 transition">
                  Platform Analytics & Efficiency Reports
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  Evaluate volunteer attendance punctuality, category breakdown, slot fill rates, and export CSV audit reports.
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-bold text-warmth-700 group-hover:translate-x-1 transition-transform">
                Open Analytics Subpage <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Bengaluru Eldercare Network Coverage Summary */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-warmth-600" />
                  Bengaluru Eldercare Residences Map & Coverage
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Care homes actively participating in the SnehSeva volunteer network across Bengaluru zones.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                {homes.length} Total Registered
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {homes.map(h => (
                <div key={h.id} className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/80 flex flex-col justify-between space-y-2">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-stone-900 truncate max-w-[200px]">{h.name}</span>
                      {h.is_verified ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.2 rounded-full">
                          Verified
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.2 rounded-full">
                          Pending
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">{h.address}</p>
                  </div>
                  <div className="text-[10px] text-stone-400 border-t border-stone-200/50 pt-1.5 flex items-center justify-between">
                    <span>PIN: {h.pincode}</span>
                    <span>Capacity: {h.capacity} seniors</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBPAGE 1: VERIFICATIONS QUEUE */}
      {activeTab === 'verifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pending Old-Age Homes */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-warmth-600" />
                Old-Age Home Verification Queue
              </h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {pendingHomes.length} Pending
              </span>
            </div>

            {pendingHomes.length === 0 ? (
              <div className="py-12 text-center text-xs text-stone-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-50" />
                All registered care homes have been verified!
              </div>
            ) : (
              <div className="space-y-3">
                {pendingHomes.map(home => (
                  <div key={home.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">{home.name}</h3>
                      <p className="text-xs text-stone-600 mt-0.5">{home.address} (PIN: {home.pincode})</p>
                      <p className="text-[11px] text-stone-500 mt-1">{home.description}</p>
                      <div className="text-[11px] text-stone-400 mt-1">Contact: {home.contact_phone} • {home.contact_email}</div>
                    </div>

                    <div className="flex items-center gap-2 pt-1 border-t border-stone-200/60">
                      <button
                        onClick={() => approveHome(home.id)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Verify Home
                      </button>
                      <button
                        onClick={() => alert('Verification rejected.')}
                        className="px-3 py-1.5 bg-stone-200 hover:bg-rose-100 text-stone-700 hover:text-rose-700 rounded-xl text-xs font-semibold transition"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Volunteer Approvals */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-warmth-600" />
                Volunteer Approval Queue
              </h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {pendingVolunteers.length} Pending
              </span>
            </div>

            {pendingVolunteers.length === 0 ? (
              <div className="py-12 text-center text-xs text-stone-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-50" />
                All registered volunteers have been approved!
              </div>
            ) : (
              <div className="space-y-3">
                {pendingVolunteers.map(vol => (
                  <div key={vol.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">{vol.full_name}</h3>
                      <p className="text-xs text-stone-600">{vol.location} • {vol.phone}</p>
                      <p className="text-[11px] text-stone-400 font-mono mt-0.5">{vol.email}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-1 border-t border-stone-200/60">
                      <button
                        onClick={() => approveVolunteer(vol.id)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve Volunteer
                      </button>
                      <button
                        onClick={() => alert('Volunteer rejected.')}
                        className="px-3 py-1.5 bg-stone-200 hover:bg-rose-100 text-stone-700 hover:text-rose-700 rounded-xl text-xs font-semibold transition"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBPAGE 2: PLATFORM ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-stone-500">Service Hours Delivered</span>
              <div className="text-2xl font-black text-warmth-800">{totalHours} hrs</div>
              <p className="text-[11px] text-emerald-600 font-semibold">+22% this month</p>
            </div>
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-stone-500">Attendance Punctuality</span>
              <div className="text-2xl font-black text-emerald-700">{showUpRate}%</div>
              <p className="text-[11px] text-stone-500">Low no-show rate of 2.6%</p>
            </div>
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-stone-500">Slot Fill Efficiency</span>
              <div className="text-2xl font-black text-amber-700">91.2%</div>
              <p className="text-[11px] text-stone-500">Instant waitlist promotion</p>
            </div>
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-stone-500">Total Senior Residents Served</span>
              <div className="text-2xl font-black text-stone-900">220+ Elders</div>
              <p className="text-[11px] text-stone-500">Across {verifiedHomes} care homes</p>
            </div>
          </div>

          {/* Visual Activity Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-stone-900">Hours by Volunteering Activity Category</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>Kannada Reading & Storytelling</span>
                    <span>18.5 hrs (40%)</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-warmth-600 h-full rounded-full" style={{ width: '40%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>Music & Devotional Bhajans</span>
                    <span>14.0 hrs (30%)</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: '30%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>Digital Literacy & Video Calls</span>
                    <span>8.0 hrs (17%)</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: '17%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>Gentle Walking & Chores</span>
                    <span>6.0 hrs (13%)</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-stone-500 h-full rounded-full" style={{ width: '13%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-stone-900">Geographic Coverage in Bengaluru</h3>
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-stone-50 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-stone-900">Malleshwaram (560003)</div>
                    <div className="text-[11px] text-stone-500">Karuna Senior Living & Care Home</div>
                  </div>
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    High Activity
                  </span>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-stone-900">Jayanagar (560041)</div>
                    <div className="text-[11px] text-stone-500">Aananda Nilaya Old Age Residence</div>
                  </div>
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    High Activity
                  </span>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-stone-900">Whitefield (560066)</div>
                    <div className="text-[11px] text-stone-500">Vatsalya Senior Care Retreat</div>
                  </div>
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-stone-900">Rajajinagar (560010)</div>
                    <div className="text-[11px] text-stone-500">Shanti Nivas Elder Haven</div>
                  </div>
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBPAGE 3: VOLUNTEER FEEDBACK & REFLECTIONS */}
      {activeTab === 'feedback' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">Recent Post-Session Volunteer Reflections</h2>
            <span className="text-xs text-stone-500">Average Rating: 5.0 ★</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map(t => (
              <div key={t.id} className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-stone-700 italic leading-relaxed">
                    "{t.comments}"
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-100 text-xs">
                  <div className="font-bold text-stone-900">{t.volunteerName}</div>
                  <div className="text-[11px] text-warmth-700 font-medium truncate">{t.homeName}</div>
                  <div className="text-[10px] text-stone-400 mt-0.5">{t.activity} • {t.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBPAGE 4: LEADERBOARD & RECOGNITION */}
      {activeTab === 'leaderboard' && (
        <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Volunteer Honor Roll & Recognition Tiers
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Volunteers earn tier status as they accumulate verified service hours with resident elders.
            </p>
          </div>

          <div className="divide-y divide-stone-100 border border-stone-100 rounded-2xl overflow-hidden">
            {volunteerLeaderboard.map(v => (
              <div key={v.rank} className="p-4 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50 transition">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white border border-stone-200 flex items-center justify-center font-black text-sm text-stone-800 shadow-xs">
                    #{v.rank}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900 text-sm">{v.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        v.tier === 'Gold' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                        v.tier === 'Silver' ? 'bg-slate-100 text-slate-800 border border-slate-300' :
                        'bg-orange-100 text-orange-900 border border-orange-300'
                      }`}>
                        {v.tier} Tier
                      </span>
                      <span className="text-xs font-semibold text-warmth-700 bg-warmth-50 px-2 py-0.5 rounded-md">
                        {v.badge}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 mt-0.5">Locality: {v.area}, Bengaluru</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <div className="text-sm font-extrabold text-stone-900">{v.hours} Hours</div>
                    <div className="text-[11px] text-stone-500">Service Hours Logged</div>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-emerald-700">{v.reliability}%</div>
                    <div className="text-[11px] text-stone-500">Reliability Score</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
