import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Users, Sparkles, Check, AlertCircle, BookmarkPlus, Info, ArrowUpRight } from 'lucide-react';
import { calculateMatchScore, getMatchBadgeColor } from '../api/matching';
import MatchExplainerModal from './MatchExplainerModal';
import BellToggle from './ui/BellToggle';

export default function OpportunityCard({
  opportunity,
  volunteer,
  isApproved,
  userBooking,
  waitlistPosition = null,
  waitlistCount = 0,
  onBook,
  onCancel
}) {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const matchScore = volunteer ? calculateMatchScore(volunteer, opportunity) : null;
  const badgeStyle = matchScore !== null ? getMatchBadgeColor(matchScore) : null;

  const isFull = opportunity.slots_filled >= opportunity.slots_total;
  const isBooked = userBooking && userBooking.status !== 'cancelled';
  const isWaitlisted = userBooking && userBooking.status === 'waitlisted';

  // Capacity calculations for dual progress bar
  const fillPercentage = Math.min(100, (opportunity.slots_filled / opportunity.slots_total) * 100);

  const handleAction = async () => {
    if (loading) return;
    setLoading(true);
    try {
      if (isBooked) {
        await onCancel(userBooking.id, opportunity.id);
      } else {
        await onBook(opportunity.id, isFull ? 'waitlisted' : 'confirmed', matchScore);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200/80 hover:border-warmth-300 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between group">
      <div>
        {/* Header with Type & Interactive Match Badge */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-warmth-100 text-warmth-800">
            {opportunity.type?.replace('_', ' ')}
          </span>

          {matchScore !== null && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition hover:scale-105 active:scale-95 ${badgeStyle.bg}`}
              title="Click to view rule-based compatibility algorithm breakdown"
            >
              <Sparkles className="w-3.5 h-3.5 text-warmth-600" />
              <span>{matchScore}% Match</span>
              <Info className="w-3 h-3 opacity-60 ml-0.5" />
            </button>
          )}
        </div>

        {/* Title & Care Home Info */}
        <h3 className="text-lg font-bold text-stone-900 group-hover:text-warmth-800 transition-colors line-clamp-2 mb-1.5">
          {opportunity.title}
        </h3>
        <p className="text-sm font-semibold text-warmth-700 mb-2">
          {opportunity.homes?.name || 'Local Care Residence'}
        </p>

        <p className="text-xs text-stone-600 line-clamp-2 mb-4 leading-relaxed">
          {opportunity.description}
        </p>

        {/* Meta details: Date, Time, Location */}
        <div className="space-y-1.5 text-xs text-stone-500 mb-4 bg-stone-50/80 p-3 rounded-2xl border border-stone-100">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-warmth-600 shrink-0" />
            <span className="font-medium text-stone-700">{formatDate(opportunity.event_date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-warmth-600 shrink-0" />
            <span>{opportunity.start_time?.slice(0, 5)} - {opportunity.end_time?.slice(0, 5)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-warmth-600 shrink-0" />
            <span className="truncate">{opportunity.homes?.address || 'Malleshwaram, Bengaluru'} (PIN: {opportunity.homes?.pincode || '560003'})</span>
          </div>
        </div>

        {/* Tags: Skills & Languages */}
        <div className="space-y-2 mb-5">
          {opportunity.required_languages?.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold text-stone-400 uppercase">Languages:</span>
              {opportunity.required_languages.map(lang => (
                <span
                  key={lang}
                  className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium"
                >
                  {lang}
                </span>
              ))}
            </div>
          )}

          {opportunity.required_skills?.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold text-stone-400 uppercase">Skills:</span>
              {opportunity.required_skills.map(skill => (
                <span
                  key={skill}
                  className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer: Visual Dual Progress Bar & Action */}
      <div className="pt-3 border-t border-stone-100 space-y-3">
        {/* Dual Progress Bar: Confirmed Slots + Waitlist Indicator */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-stone-600">
            <span className="flex items-center gap-1 font-semibold">
              <Users className="w-3.5 h-3.5 text-stone-400" />
              {opportunity.slots_filled} / {opportunity.slots_total} Confirmed
            </span>

            {isFull ? (
              <span className="text-amber-800 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 text-[11px] flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-600" />
                Waitlist Active ({waitlistCount > 0 ? `${waitlistCount} waiting` : 'Join queue'})
              </span>
            ) : (
              <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 text-[11px]">
                {opportunity.slots_total - opportunity.slots_filled} slots open
              </span>
            )}
          </div>

          {/* Visual capacity bar */}
          <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden flex">
            <div
              className={`h-full transition-all duration-300 ${isFull ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${fillPercentage}%` }}
            />
          </div>
        </div>

        {/* Action Button */}
        {!isApproved ? (
          <div className="w-full py-2.5 px-3 bg-stone-100 text-stone-500 rounded-xl text-xs text-center font-medium border border-stone-200 flex items-center justify-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
            Profile Pending Admin Approval
          </div>
        ) : isBooked && !isWaitlisted ? (
          <div className="flex items-center gap-2">
            <span className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold text-center border flex items-center justify-center gap-1.5 bg-emerald-50 text-emerald-900 border-emerald-300 shadow-xs">
              <Check className="w-3.5 h-3.5" />
              Booking Confirmed
            </span>
            <button
              onClick={handleAction}
              disabled={loading}
              className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold transition"
              title="Cancel your booking and free your spot for waitlisted volunteers"
            >
              Cancel
            </button>
          </div>
        ) : (isFull || isWaitlisted) ? (
          <div className="flex items-center justify-between gap-2">
            <BellToggle
              offLabel={`Notify & Join Waitlist (#${waitlistCount + 1})`}
              onLabel={`Waitlisted (#${waitlistPosition || 1})`}
              size="sm"
              radius={12}
              color="#ffffff"
              background="#d97706"
              onColor="#78350f"
              onBackground="#fef3c7"
              badge={false}
              pressed={Boolean(isWaitlisted)}
              disabled={loading}
              onChange={() => handleAction()}
              className="w-full"
            />
          </div>
        ) : (
          <button
            onClick={handleAction}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 bg-warmth-600 hover:bg-warmth-700 text-white shadow-warmth-600/20 active:scale-[0.99]"
          >
            <Check className="w-3.5 h-3.5" />
            Confirm Volunteer Slot
          </button>
        )}
      </div>

      {/* Interactive Match Algorithm Explainer Modal */}
      {showModal && (
        <MatchExplainerModal
          volunteer={volunteer}
          opportunity={opportunity}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
