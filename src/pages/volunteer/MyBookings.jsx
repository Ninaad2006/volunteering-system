import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import FeedbackModal from '../../components/FeedbackModal';
import { Calendar, Clock, MapPin, CheckCircle2, Award, XCircle, Star } from 'lucide-react';

export default function MyBookings() {
  const { profile, volunteerDetails } = useAuth();
  const { opportunities, bookings, cancelBooking } = useData();
  const [feedbackBooking, setFeedbackBooking] = useState(null);

  const myBookings = bookings.filter(b => b.volunteer_id === profile?.id);

  const getOpportunity = (oppId) => {
    return opportunities.find(o => o.id === oppId);
  };

  const handleCancel = (bookingId, oppId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? If someone is on the waitlist, they will be automatically promoted.')) return;
    const res = cancelBooking(bookingId, oppId);
    if (res.autoPromoted) {
      alert('✓ Booking cancelled. A waitlisted volunteer has been automatically promoted to take your spot!');
    } else {
      alert('Booking cancelled.');
    }
  };

  const statusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed Slot
          </span>
        );
      case 'waitlisted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" /> Waitlisted (#1 in line)
          </span>
        );
      case 'attended':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
            <Award className="w-3.5 h-3.5" /> Attended & Verified
          </span>
        );
      case 'no_show':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            <XCircle className="w-3.5 h-3.5" /> No-Show
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-600">
            Cancelled
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">My Bookings & Volunteering Log</h1>
          <p className="text-xs text-stone-500 mt-1">
            Track your confirmed attendance, waitlist queues, and accumulated service hours.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-warmth-50 p-4 rounded-2xl border border-warmth-200">
          <div>
            <div className="text-xl font-extrabold text-warmth-800">{volunteerDetails?.total_hours || 0} Hours</div>
            <div className="text-[11px] font-semibold text-warmth-700">Total Hours Earned</div>
          </div>
          <div className="h-8 w-px bg-warmth-200" />
          <div>
            <div className="text-xl font-extrabold text-stone-800">{volunteerDetails?.reliability_score || 100}%</div>
            <div className="text-[11px] font-semibold text-stone-600">Reliability Score</div>
          </div>
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {myBookings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 p-6">
            <p className="text-stone-500 text-sm">You haven't booked any sessions yet.</p>
          </div>
        ) : (
          myBookings.map(b => {
            const opp = getOpportunity(b.opportunity_id);
            if (!opp) return null;

            return (
              <div
                key={b.id}
                className="bg-white rounded-3xl border border-stone-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 max-w-xl">
                  <div className="flex items-center gap-2">
                    {statusBadge(b.status)}
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                      Match: {b.match_score}%
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-stone-900">{opp.title}</h3>
                  <p className="text-xs font-semibold text-warmth-700">{opp.homes?.name}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 pt-1">
                    <span className="flex items-center gap-1 font-medium text-stone-700">
                      <Calendar className="w-3.5 h-3.5 text-warmth-600" /> {opp.event_date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-warmth-600" /> {opp.start_time} - {opp.end_time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-warmth-600" /> {opp.homes?.address}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-stone-100">
                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancel(b.id, opp.id)}
                      className="px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition"
                    >
                      Cancel Booking
                    </button>
                  )}
                  {b.status === 'waitlisted' && (
                    <button
                      onClick={() => handleCancel(b.id, opp.id)}
                      className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition"
                    >
                      Leave Waitlist
                    </button>
                  )}
                  {b.status === 'attended' && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                        +{b.hours_logged || '2.0'} hrs added
                      </span>
                      <button
                        onClick={() => setFeedbackBooking({ booking: b, title: opp.title })}
                        className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
                      >
                        <Star className="w-3.5 h-3.5" /> Leave Feedback
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Feedback Modal */}
      {feedbackBooking && (
        <FeedbackModal
          booking={feedbackBooking.booking}
          opportunityTitle={feedbackBooking.title}
          onClose={() => setFeedbackBooking(null)}
          onSuccess={() => alert('Feedback submitted successfully!')}
        />
      )}
    </div>
  );
}
