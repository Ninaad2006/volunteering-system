import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import OpportunityCard from '../../components/OpportunityCard';
import Card from '../../components/ui/Card';
import Label from '../../components/ui/Label';
import { calculateMatchScore } from '../../api/matching';
import { Search, Filter, Sparkles, Award, Clock, Heart, CheckCircle2, Zap, ArrowRight, Bell } from 'lucide-react';

export default function VolunteerDashboard() {
  const { profile, volunteerDetails, isApproved } = useAuth();
  const { toast } = useToast();
  const {
    opportunities,
    bookings,
    bookOpportunity,
    cancelBooking
  } = useData();

  const [promotionNotification, setPromotionNotification] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [sortBy, setSortBy] = useState('match');

  // Current volunteer's active bookings
  const myBookings = useMemo(() => {
    return bookings.filter(b => b.volunteer_id === profile?.id && b.status !== 'cancelled');
  }, [bookings, profile?.id]);

  // Handle Volunteer Sign-up (Confirm or Waitlist)
  const handleBook = (opportunityId, requestedStatus, matchScore) => {
    const opp = opportunities.find(o => o.id === opportunityId);
    const res = bookOpportunity(opportunityId, profile.id, matchScore, requestedStatus);

    if (res.status === 'confirmed') {
      toast.success(`Booking confirmed for "${opp?.title}"! You are on the confirmed roster.`);
    } else {
      toast.info(`Placed on waitlist for "${opp?.title}". You'll be auto-promoted if a spot opens.`);
    }
  };

  // Handle Cancellation (Triggers Smart Waitlist Promotion)
  const handleCancel = (bookingId, opportunityId) => {
    const opp = opportunities.find(o => o.id === opportunityId);
    const res = cancelBooking(bookingId, opportunityId);

    if (res.autoPromoted) {
      setPromotionNotification({
        title: opp?.title || 'Care Activity',
        promotedName: 'Earliest Waitlist Candidate'
      });
      toast.success(`Booking cancelled. Earliest waitlist volunteer was automatically promoted to Confirmed!`);
    } else {
      toast.info('Booking cancelled.');
    }
  };

  // 1-Click Simulation of a Confirmed Volunteer Cancelling & Promoting Waitlist
  const handleSimulatePromotion = () => {
    // Check Kannada reading session at Karuna Senior Living
    const oppId = '44444444-4444-4444-4444-444444444441';
    const confirmedBooking = bookings.find(b => b.opportunity_id === oppId && b.status === 'confirmed');
    if (confirmedBooking) {
      handleCancel(confirmedBooking.id, oppId);
    } else {
      // Try music session
      const musicId = '44444444-4444-4444-4444-444444444442';
      const musicBooking = bookings.find(b => b.opportunity_id === musicId && b.status === 'confirmed');
      if (musicBooking) {
        handleCancel(musicBooking.id, musicId);
      } else {
        toast.info('All active demo bookings have already been processed.');
      }
    }
  };

  // Filter & Sort Opportunities
  const filteredOpportunities = useMemo(() => {
    return opportunities
      .filter(opp => {
        const textMatch =
          opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          opp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          opp.homes?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          opp.homes?.address?.toLowerCase().includes(searchQuery.toLowerCase());

        const langMatch =
          selectedLanguage === 'All' ||
          opp.required_languages?.some(l => l.toLowerCase() === selectedLanguage.toLowerCase());

        const skillMatch =
          selectedSkill === 'All' ||
          opp.required_skills?.some(s => s.toLowerCase() === selectedSkill.toLowerCase());

        return textMatch && langMatch && skillMatch;
      })
      .sort((a, b) => {
        if (sortBy === 'match') {
          const scoreA = volunteerDetails ? calculateMatchScore(volunteerDetails, a) : 0;
          const scoreB = volunteerDetails ? calculateMatchScore(volunteerDetails, b) : 0;
          return scoreB - scoreA;
        } else {
          return new Date(a.event_date) - new Date(b.event_date);
        }
      });
  }, [opportunities, searchQuery, selectedLanguage, selectedSkill, sortBy, volunteerDetails]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Promotion Notification Banner */}
      {promotionNotification && (
        <div className="p-4 bg-emerald-600 text-white rounded-2xl shadow-lg flex items-center justify-between gap-4 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <Zap className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="font-extrabold text-sm flex items-center gap-2">
                Automated Waitlist Promotion Executed!
              </div>
              <p className="text-xs text-emerald-100">
                A confirmed slot opened for <strong>{promotionNotification.title}</strong>. Earliest waitlist candidate <strong>{promotionNotification.promotedName}</strong> was immediately promoted to Confirmed!
              </p>
            </div>
          </div>
          <button
            onClick={() => setPromotionNotification(null)}
            className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Welcome Hero & Stats */}
      <Card padding="lg" className="bg-ink-light border-beige">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <Label className="flex items-center gap-2">
              <Heart className="w-3.5 h-3.5 text-ocean" strokeWidth={1.5} />
              Volunteer Portal &amp; Smart Booking
            </Label>
            <h1 className="font-serif text-4xl sm:text-5xl tracking-tight text-ocean leading-none">
              Namaskara, <em className="italic">{profile?.full_name || 'Volunteer'}</em>.
            </h1>
            <p className="text-base leading-relaxed text-ocean/85 max-w-xl">
              Explore opportunities matched to your languages, skills, and weekly availability across Bengaluru&apos;s old-age residences.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-beige lg:pl-8">
            <div>
              <div className="font-serif text-3xl text-ocean tracking-tight">{volunteerDetails?.total_hours || 0} hrs</div>
              <Label className="mt-1">Hours Dedicated</Label>
            </div>
            <div>
              <div className="font-serif text-3xl text-ocean tracking-tight">{volunteerDetails?.reliability_score || 100}%</div>
              <Label className="mt-1">Reliability</Label>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="font-serif text-3xl text-ocean tracking-tight">{myBookings.filter(b => b.status === 'confirmed').length}</div>
              <Label className="mt-1">Confirmed</Label>
            </div>
          </div>
        </div>
      </Card>

      {/* Interactive Phase 3 Demo Tool: Smart Waitlist Simulation */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-500 text-white rounded-xl">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-stone-900 block">Smart Waitlist & Auto-Promotion Engine Active</span>
            <span className="text-stone-600">
              When an opportunity reaches maximum capacity, applicants enter a FIFO waitlist. If any confirmed participant cancels, the system automatically promotes the earliest waitlist candidate.
            </span>
          </div>
        </div>
        <button
          onClick={handleSimulatePromotion}
          className="shrink-0 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-xs transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Zap className="w-3.5 h-3.5" />
          Test Auto-Promotion
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl border border-stone-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by care home name, area (Malleshwaram, Jayanagar), or activity..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-warmth-500/20 focus:border-warmth-500"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-stone-500 shrink-0">Sort By:</label>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="text-xs py-2 px-3 bg-stone-50 border border-stone-200 rounded-xl font-medium text-stone-700 focus:outline-none focus:ring-2 focus:ring-warmth-500/20"
            >
              <option value="match">Highest Match Score (Recommended)</option>
              <option value="date">Upcoming Event Date</option>
            </select>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100 text-xs">
          {/* Languages */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-stone-500 mr-1">Language:</span>
            {['All', 'Kannada', 'English', 'Hindi'].map(lang => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  selectedLanguage === lang
                    ? 'bg-warmth-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          {/* Skills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-stone-500 mr-1">Skill:</span>
            {['All', 'Companionship', 'Music & Singing', 'Reading & Storytelling', 'Digital Literacy'].map(skill => (
              <button
                key={skill}
                onClick={() => setSelectedSkill(skill)}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  selectedSkill === skill
                    ? 'bg-warmth-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Opportunities Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
            Available Opportunities
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
              {filteredOpportunities.length} found
            </span>
          </h2>
          <span className="text-xs text-stone-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-warmth-600" />
            Sorted by personalized rule-based compatibility
          </span>
        </div>

        {filteredOpportunities.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-stone-300 p-8">
            <Heart className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-stone-800 mb-1">No activities found matching filters</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Try adjusting your language or skill filters to discover other volunteering sessions.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOpportunities.map(opp => {
              const oppBookings = bookings.filter(b => b.opportunity_id === opp.id && b.status !== 'cancelled');
              const userBooking = oppBookings.find(b => b.volunteer_id === profile?.id);
              
              // Calculate waitlist specifics
              const waitlistQueue = oppBookings.filter(b => b.status === 'waitlisted');
              const waitlistCount = waitlistQueue.length;
              let waitlistPosition = null;
              if (userBooking && userBooking.status === 'waitlisted') {
                waitlistPosition = waitlistQueue.findIndex(b => b.id === userBooking.id) + 1;
              }

              return (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  volunteer={volunteerDetails}
                  isApproved={isApproved}
                  userBooking={userBooking}
                  waitlistPosition={waitlistPosition}
                  waitlistCount={waitlistCount}
                  onBook={handleBook}
                  onCancel={handleCancel}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
