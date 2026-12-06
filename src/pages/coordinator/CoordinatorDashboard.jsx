import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import WhatsAppButton from '../../components/WhatsAppButton';
import NotificationHubModal from '../../components/NotificationHubModal';
import BellToggle from '../../components/ui/BellToggle';
import {
  Building2,
  Plus,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  BellRing,
  ArrowUpCircle,
  Zap,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

export default function CoordinatorDashboard() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Derive active coordinator subpage from URL pathname
  let activeSubpage = 'dashboard';
  if (location.pathname === '/coordinator/opportunities') {
    activeSubpage = 'opportunities';
  } else if (location.pathname === '/coordinator/attendance') {
    activeSubpage = 'attendance';
  }
  const {
    homes,
    opportunities,
    bookings,
    manualPromote,
    addSlot,
    checkinAttendance,
    createOpportunity
  } = useData();

  // Selected Home (defaults to current coordinator's home)
  const defaultHome = homes.find(h => h.coordinator_id === profile?.id) || homes[0];
  const [selectedHomeId, setSelectedHomeId] = useState(defaultHome?.id);
  const [showNotificationHub, setShowNotificationHub] = useState(false);

  // When switching demo user, keep home in sync if changed
  const activeHome = homes.find(h => h.id === selectedHomeId) || defaultHome;

  // Filter opportunities for the selected home
  const myOpportunities = opportunities.filter(o => o.home_id === activeHome?.id);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'recurring',
    required_skills: ['Companionship'],
    required_languages: ['Kannada'],
    event_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    start_time: '10:00',
    end_time: '12:00',
    slots_total: 3
  });

  // 1-Click Attendance Check-In
  const handleAttendance = (bookingId, status) => {
    checkinAttendance(bookingId, status);
    if (status === 'attended') {
      toast.success('Attendance checked in! 2.0 service hours credited to volunteer profile.');
    } else {
      toast.warning('Volunteer marked as No-Show. Reliability rating adjusted.');
    }
  };

  // Manual Promotion from Waitlist
  const handleManualPromote = (bookingId, opportunityId) => {
    manualPromote(bookingId, opportunityId);
    toast.success('Volunteer promoted from waitlist to confirmed slot!');
  };

  // Add an extra slot (+1)
  const handleAddSlot = (opportunityId) => {
    addSlot(opportunityId);
    toast.success('Capacity increased by 1 slot!');
  };

  const handleCreateOpportunity = (e) => {
    e.preventDefault();
    createOpportunity({
      home_id: activeHome.id,
      ...formData,
      homes: {
        name: activeHome.name,
        address: activeHome.address,
        pincode: activeHome.pincode
      }
    });
    setShowCreateModal(false);
    alert('Activity opportunity successfully posted for volunteers!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Home Header & Selector Banner */}
      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3">
          {/* Home Selector Dropdown */}
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-warmth-100 text-warmth-800 rounded-2xl">
              <Building2 className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <select
                  value={activeHome?.id}
                  onChange={(e) => setSelectedHomeId(e.target.value)}
                  className="text-lg sm:text-xl font-extrabold text-stone-900 bg-transparent border-b-2 border-warmth-500 pb-0.5 focus:outline-none cursor-pointer"
                >
                  {homes.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-stone-500" />
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                {activeHome?.address} • PIN: {activeHome?.pincode} • Capacity: {activeHome?.capacity} residents
              </p>
            </div>
          </div>
          <p className="text-xs text-stone-600 max-w-2xl">{activeHome?.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeHome?.is_verified ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Verified Residence
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Pending Admin Verification
            </span>
          )}

          {/* Open Notification & Reminder Hub */}
          <BellToggle
            offLabel="Batch Alerts"
            onLabel="Hub Open"
            size="sm"
            radius={12}
            color="#292929"
            background="#f5f5f4"
            onColor="#ffffff"
            onBackground="#292929"
            badge={false}
            pressed={showNotificationHub}
            onChange={(next) => setShowNotificationHub(next)}
          />

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-warmth-600 hover:bg-warmth-700 text-white rounded-xl text-xs font-bold shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            Post New Activity
          </button>
        </div>
      </div>

      {/* SUBPAGE 0: RESIDENCE DASHBOARD OVERVIEW */}
      {activeSubpage === 'dashboard' && (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-stone-500">Activities Posted</span>
              <div className="text-2xl font-black text-stone-900">{myOpportunities.length}</div>
              <p className="text-[11px] text-stone-500">At {activeHome?.name}</p>
            </div>
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-stone-500">Confirmed Volunteers</span>
              <div className="text-2xl font-black text-emerald-700">
                {bookings.filter(b => myOpportunities.some(o => o.id === b.opportunity_id) && b.status === 'confirmed').length}
              </div>
              <p className="text-[11px] text-stone-500">Across upcoming sessions</p>
            </div>
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-stone-500">Waitlist Queue</span>
              <div className="text-2xl font-black text-amber-700">
                {bookings.filter(b => myOpportunities.some(o => o.id === b.opportunity_id) && b.status === 'waitlisted').length}
              </div>
              <p className="text-[11px] text-stone-500">Auto-promoted on cancellation</p>
            </div>
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-stone-500">Residence Capacity</span>
              <div className="text-2xl font-black text-warmth-800">{activeHome?.capacity || 0} Seniors</div>
              <p className="text-[11px] text-stone-500">PIN: {activeHome?.pincode}</p>
            </div>
          </div>

          {/* Quick Subpage Navigation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              type="button"
              onClick={() => navigate('/coordinator/opportunities')}
              className="text-left p-6 bg-white rounded-3xl border border-stone-200 hover:border-warmth-400 shadow-sm transition space-y-3 group"
            >
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-2xl bg-warmth-100 text-warmth-800">
                  <Calendar className="w-5 h-5" />
                </span>
                <ChevronRight className="w-5 h-5 text-stone-400 group-hover:translate-x-1 transition-transform" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900">Manage Activities</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Create new volunteer sessions, adjust slot capacities (+1 Slot), and review schedules.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/coordinator/attendance')}
              className="text-left p-6 bg-white rounded-3xl border border-stone-200 hover:border-warmth-400 shadow-sm transition space-y-3 group"
            >
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-800">
                  <Users className="w-5 h-5" />
                </span>
                <ChevronRight className="w-5 h-5 text-stone-400 group-hover:translate-x-1 transition-transform" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900">Attendance &amp; Rosters</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Check in confirmed volunteers, send WhatsApp reminders, and promote waitlisted applicants.
                </p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* SUBPAGE 1: MANAGE ACTIVITIES */}
      {activeSubpage === 'opportunities' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900">Manage Activities</h2>
            <span className="text-xs text-stone-500">{myOpportunities.length} Activities at {activeHome?.name}</span>
          </div>

          {myOpportunities.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 p-6">
              <p className="text-sm text-stone-500">No activities posted yet for this residence.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myOpportunities.map((opp) => {
                const oppBookings = bookings.filter((b) => b.opportunity_id === opp.id && b.status !== 'cancelled');
                const waitlistedBookings = oppBookings.filter((b) => b.status === 'waitlisted');

                return (
                  <div key={opp.id} className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-warmth-100 text-warmth-800">
                          {opp.type}
                        </span>
                        <span className="text-xs font-semibold text-stone-600 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-warmth-600" /> {opp.event_date}
                        </span>
                        <span className="text-xs font-semibold text-stone-600 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-warmth-600" /> {opp.start_time} - {opp.end_time}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-stone-900">{opp.title}</h3>
                      <p className="text-xs text-stone-600 leading-relaxed">{opp.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {opp.required_skills?.map(s => (
                          <span key={s} className="text-[11px] px-2 py-0.5 rounded-lg bg-stone-100 text-stone-700 font-medium">{s}</span>
                        ))}
                        {opp.required_languages?.map(l => (
                          <span key={l} className="text-[11px] px-2 py-0.5 rounded-lg bg-warmth-50 text-warmth-800 font-medium">{l}</span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-stone-800">
                          {opp.slots_filled} / {opp.slots_total} Slots Confirmed
                        </div>
                        <div className="text-[11px] font-semibold text-amber-700">
                          {waitlistedBookings.length > 0 ? `${waitlistedBookings.length} waiting in line` : 'No waitlist'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleAddSlot(opp.id)}
                          className="px-3 py-1.5 text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> +1 Slot
                        </button>
                        <button
                          onClick={() => navigate('/coordinator/attendance')}
                          className="px-3 py-1.5 text-xs font-bold text-white bg-warmth-600 hover:bg-warmth-700 rounded-xl transition"
                        >
                          View Roster
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBPAGE 2: ATTENDANCE & ROSTERS */}
      {activeSubpage === 'attendance' && (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-stone-900">Attendance &amp; Volunteer Rosters</h2>
          <span className="text-xs text-stone-500">{myOpportunities.length} Activities at {activeHome?.name}</span>
        </div>

        {myOpportunities.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 p-6">
            <p className="text-sm text-stone-500">No activities posted yet for this residence.</p>
          </div>
        ) : (
          myOpportunities.map((opp) => {
            const oppBookings = bookings.filter((b) => b.opportunity_id === opp.id && b.status !== 'cancelled');
            const confirmedBookings = oppBookings.filter((b) => b.status === 'confirmed');
            const waitlistedBookings = oppBookings.filter((b) => b.status === 'waitlisted');

            return (
              <div key={opp.id} className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6">
                {/* Activity Info & Capacity Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-warmth-100 text-warmth-800">
                        {opp.type}
                      </span>
                      <span className="text-xs text-stone-400">•</span>
                      <span className="text-xs font-semibold text-stone-600 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-warmth-600" /> {opp.event_date}
                      </span>
                      <span className="text-xs font-semibold text-stone-600 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-warmth-600" /> {opp.start_time} - {opp.end_time}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900">{opp.title}</h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-sm font-bold text-stone-800">
                        {opp.slots_filled} / {opp.slots_total} Slots Confirmed
                      </div>
                      <div className="text-[11px] font-semibold text-amber-700">
                        {waitlistedBookings.length > 0
                          ? `⚠️ ${waitlistedBookings.length} waiting in line`
                          : 'No waitlist'}
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddSlot(opp.id)}
                      className="px-3 py-1.5 text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition flex items-center gap-1"
                      title="Increase capacity by 1 slot"
                    >
                      <Plus className="w-3.5 h-3.5" /> +1 Slot
                    </button>
                  </div>
                </div>

                {/* Confirmed Volunteers Roster */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-warmth-600" />
                    Confirmed Volunteers ({confirmedBookings.length})
                  </h4>

                  {confirmedBookings.length === 0 ? (
                    <p className="text-xs text-stone-400 italic">No volunteers have confirmed for this activity yet.</p>
                  ) : (
                    <div className="divide-y divide-stone-100 border border-stone-100 rounded-2xl overflow-hidden">
                      {confirmedBookings.map((b) => {
                        const vol = b.volunteer_id === '00000000-0000-0000-0000-000000000005'
                          ? { full_name: 'Ananya Bhat', phone: '+91 97401 55667', location: 'Malleshwaram, Bengaluru' }
                          : b.volunteer_id === '00000000-0000-0000-0000-000000000006'
                          ? { full_name: 'Rohan Sharma', phone: '+91 98802 66778', location: 'Jayanagar, Bengaluru' }
                          : { full_name: 'Vinay Prasad', phone: '+91 96114 88990', location: 'Rajajinagar, Bengaluru' };

                        return (
                          <div
                            key={b.id}
                            className="p-3 sm:p-4 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50 transition"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-stone-900">{vol.full_name}</span>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                  Match: {b.match_score}%
                                </span>
                              </div>
                              <div className="text-xs text-stone-500 mt-0.5">
                                {vol.phone} • {vol.location}
                              </div>
                            </div>

                            {/* Actions: WhatsApp Reminder + Attendance Check-in */}
                            <div className="flex flex-wrap items-center gap-2">
                              <WhatsAppButton
                                phone={vol.phone}
                                volunteerName={vol.full_name}
                                opportunityTitle={opp.title}
                                homeName={activeHome.name}
                                date={opp.event_date}
                                time={`${opp.start_time} - ${opp.end_time}`}
                              />

                              <button
                                onClick={() => handleAttendance(b.id, 'attended')}
                                className="px-3 py-1.5 bg-warmth-600 hover:bg-warmth-700 text-white rounded-lg text-xs font-bold shadow-sm transition"
                                title="Mark volunteer as attended and auto-increment their service hours"
                              >
                                ✓ Check-in Attended
                              </button>
                              <button
                                onClick={() => handleAttendance(b.id, 'no_show')}
                                className="px-3 py-1.5 bg-stone-100 hover:bg-rose-50 text-stone-600 hover:text-rose-700 border border-stone-200 rounded-lg text-xs font-semibold transition"
                              >
                                Mark No-Show
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Waitlist Queue & Manual Promotion Controls */}
                {waitlistedBookings.length > 0 ? (
                  <div className="space-y-3 pt-3 border-t border-amber-100">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-amber-600" />
                        Active Waitlist Queue ({waitlistedBookings.length} Applicants Waiting)
                      </h4>
                      <span className="text-[11px] text-amber-800 font-semibold bg-amber-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-600" /> Auto-promotion active on cancellation
                      </span>
                    </div>

                    <div className="bg-amber-50/70 border-2 border-amber-300/80 rounded-2xl p-4 space-y-3">
                      {waitlistedBookings.map((b, idx) => {
                        const vol = b.volunteer_id === '00000000-0000-0000-0000-000000000007'
                          ? { full_name: 'Kavya Narayanan', phone: '+91 99003 77889', location: 'Indiranagar, Bengaluru' }
                          : b.volunteer_id === '00000000-0000-0000-0000-000000000006'
                          ? { full_name: 'Rohan Sharma', phone: '+91 98802 66778', location: 'Jayanagar, Bengaluru' }
                          : { full_name: 'Waitlisted Volunteer', phone: '+91 98450 00000', location: 'Bengaluru' };

                        return (
                          <div
                            key={b.id}
                            className="p-3.5 bg-white rounded-xl border border-amber-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-500 text-white shadow-xs">
                                  Position #{idx + 1}
                                </span>
                                <span className="font-bold text-sm text-stone-900">{vol.full_name}</span>
                                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                  Match: {b.match_score}%
                                </span>
                              </div>
                              <div className="text-xs text-stone-500 mt-1">
                                {vol.phone} • {vol.location}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleManualPromote(b.id, opp.id)}
                                className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5"
                                title="Manually admit this volunteer to a confirmed slot"
                              >
                                <ArrowUpCircle className="w-4 h-4" />
                                Promote to Confirmed
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-stone-400 italic pt-2">
                    No volunteers currently waiting on the waitlist for this activity.
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
      )}

      {/* Modal: Notification Hub */}
      {showNotificationHub && (
        <NotificationHubModal
          home={activeHome}
          onClose={() => setShowNotificationHub(false)}
        />
      )}

      {/* Modal: Create Opportunity */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-lg font-bold text-stone-900">Post Volunteer Activity</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-stone-400 hover:text-stone-700 text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOpportunity} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-stone-700 block mb-1">Activity Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunday Morning Kannada Newspaper Reading"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Description & Resident Needs</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe what volunteers will do with the elders..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Event Date</label>
                  <input
                    type="date"
                    required
                    value={formData.event_date}
                    onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Total Volunteer Slots</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={formData.slots_total}
                    onChange={(e) => setFormData({ ...formData, slots_total: parseInt(e.target.value) || 1 })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 block mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-warmth-600 hover:bg-warmth-700 text-white rounded-xl font-bold"
                >
                  Publish Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
