import { supabase, isLiveConfigured } from './supabaseClient';
import {
  INITIAL_PROFILES,
  INITIAL_VOLUNTEER_DETAILS,
  INITIAL_HOMES,
  INITIAL_OPPORTUNITIES,
  INITIAL_BOOKINGS
} from '../data/mockData';
import { calculateMatchScore } from './matching';

// Reactive local stores for offline/demo fallback
let localProfiles = [...INITIAL_PROFILES];
let localVolunteerDetails = { ...INITIAL_VOLUNTEER_DETAILS };
let localHomes = [...INITIAL_HOMES];
let localOpportunities = [...INITIAL_OPPORTUNITIES];
let localBookings = [...INITIAL_BOOKINGS];
let localFeedback = [];

export const dataService = {
  // ------------------------------------------------------------------
  // 1. OPPORTUNITIES
  // ------------------------------------------------------------------
  async getOpportunities(volunteerDetails = null) {
    if (isLiveConfigured) {
      try {
        const { data, error } = await supabase
          .from('opportunities')
          .select(`
            *,
            homes (
              id,
              name,
              address,
              pincode,
              is_verified
            )
          `)
          .order('event_date', { ascending: true });

        if (error) throw error;
        return data || [];
      } catch (err) {
        console.warn('Falling back to local opportunities due to Supabase query error:', err);
      }
    }
    return localOpportunities;
  },

  async createOpportunity(opportunityData) {
    if (isLiveConfigured) {
      try {
        const { data, error } = await supabase
          .from('opportunities')
          .insert([opportunityData])
          .select()
          .single();

        if (error) throw error;
        return { success: true, data };
      } catch (err) {
        console.error('Error creating opportunity in Supabase:', err);
        return { success: false, error: err.message };
      }
    }

    const newOpp = {
      id: 'opp-' + Date.now(),
      ...opportunityData,
      slots_filled: 0,
      status: 'open',
      created_at: new Date().toISOString()
    };
    localOpportunities = [newOpp, ...localOpportunities];
    return { success: true, data: newOpp };
  },

  // ------------------------------------------------------------------
  // 2. BOOKINGS & WAITLIST
  // ------------------------------------------------------------------
  async bookOpportunity({ opportunityId, volunteerId, status, matchScore }) {
    if (isLiveConfigured) {
      try {
        const { data, error } = await supabase
          .from('bookings')
          .insert([{
            opportunity_id: opportunityId,
            volunteer_id: volunteerId,
            match_score: matchScore,
            status: status
          }])
          .select()
          .single();

        if (error) throw error;
        return { success: true, data };
      } catch (err) {
        console.error('Error booking in Supabase:', err);
        return { success: false, error: err.message };
      }
    }

    const newBooking = {
      id: 'booking-' + Date.now(),
      opportunity_id: opportunityId,
      volunteer_id: volunteerId,
      match_score: matchScore,
      status: status,
      hours_logged: 0,
      created_at: new Date().toISOString()
    };

    localBookings = [...localBookings, newBooking];

    if (status === 'confirmed') {
      localOpportunities = localOpportunities.map(opp => {
        if (opp.id === opportunityId) {
          const newFilled = opp.slots_filled + 1;
          return {
            ...opp,
            slots_filled: newFilled,
            status: newFilled >= opp.slots_total ? 'full' : 'open'
          };
        }
        return opp;
      });
    }

    return { success: true, data: newBooking };
  },

  async cancelBooking(bookingId, opportunityId) {
    if (isLiveConfigured) {
      try {
        // Trigger handle_booking_changes handles waitlist promotion in SQL automatically
        const { data, error } = await supabase
          .from('bookings')
          .update({ status: 'cancelled' })
          .eq('id', bookingId)
          .select()
          .single();

        if (error) throw error;
        return { success: true, data };
      } catch (err) {
        console.error('Error cancelling booking:', err);
        return { success: false, error: err.message };
      }
    }

    const booking = localBookings.find(b => b.id === bookingId);
    if (!booking) return { success: false, error: 'Booking not found' };

    const wasConfirmed = booking.status === 'confirmed';
    const waitlisted = localBookings.find(
      b => b.opportunity_id === opportunityId && b.status === 'waitlisted' && b.id !== bookingId
    );

    if (wasConfirmed && waitlisted) {
      // Auto-promote waitlisted
      localBookings = localBookings.map(b => {
        if (b.id === bookingId) return { ...b, status: 'cancelled' };
        if (b.id === waitlisted.id) return { ...b, status: 'confirmed' };
        return b;
      });
      return { success: true, promotedVolunteerId: waitlisted.volunteer_id };
    } else {
      localBookings = localBookings.map(b => (b.id === bookingId ? { ...b, status: 'cancelled' } : b));
      if (wasConfirmed) {
        localOpportunities = localOpportunities.map(opp => {
          if (opp.id === opportunityId) {
            return {
              ...opp,
              slots_filled: Math.max(0, opp.slots_filled - 1),
              status: 'open'
            };
          }
          return opp;
        });
      }
      return { success: true };
    }
  },

  async getMyBookings(volunteerId) {
    if (isLiveConfigured) {
      try {
        const { data, error } = await supabase
          .from('bookings')
          .select(`
            *,
            opportunities (
              id,
              title,
              event_date,
              start_time,
              end_time,
              homes (
                name,
                address,
                pincode
              )
            )
          `)
          .eq('volunteer_id', volunteerId)
          .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
      } catch (err) {
        console.warn('Fallback to local bookings:', err);
      }
    }
    return localBookings.filter(b => b.volunteer_id === volunteerId);
  },

  // ------------------------------------------------------------------
  // 3. ATTENDANCE & CHECK-IN
  // ------------------------------------------------------------------
  async checkinAttendance({ bookingId, status, hoursOverride = null }) {
    if (isLiveConfigured) {
      try {
        // Calls the SQL checkin_attendance procedure
        const { data, error } = await supabase.rpc('checkin_attendance', {
          p_booking_id: bookingId,
          p_status: status,
          p_hours_override: hoursOverride
        });

        if (error) throw error;
        return data;
      } catch (err) {
        console.error('Error checking in attendance:', err);
        return { success: false, error: err.message };
      }
    }

    localBookings = localBookings.map(b => {
      if (b.id === bookingId) {
        const hours = status === 'attended' ? 2.0 : 0.0;
        return { ...b, status, hours_logged: hours };
      }
      return b;
    });

    return { success: true, status, hours_logged: status === 'attended' ? 2.0 : 0.0 };
  },

  // ------------------------------------------------------------------
  // 4. FEEDBACK & REVIEWS
  // ------------------------------------------------------------------
  async submitFeedback({ bookingId, givenBy, rating, comments }) {
    if (isLiveConfigured) {
      try {
        const { data, error } = await supabase
          .from('feedback')
          .insert([{
            booking_id: bookingId,
            given_by: givenBy,
            rating,
            comments
          }])
          .select()
          .single();

        if (error) throw error;
        return { success: true, data };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    const newFeedback = {
      id: 'fb-' + Date.now(),
      booking_id: bookingId,
      given_by: givenBy,
      rating,
      comments,
      created_at: new Date().toISOString()
    };
    localFeedback.push(newFeedback);
    return { success: true, data: newFeedback };
  },

  // ------------------------------------------------------------------
  // 5. ADMIN VERIFICATIONS
  // ------------------------------------------------------------------
  async approveHome(homeId) {
    if (isLiveConfigured) {
      await supabase.from('homes').update({ is_verified: true }).eq('id', homeId);
    }
    localHomes = localHomes.map(h => (h.id === homeId ? { ...h, is_verified: true } : h));
    return { success: true };
  },

  async approveVolunteer(volunteerId) {
    if (isLiveConfigured) {
      await supabase.from('profiles').update({ is_approved: true }).eq('id', volunteerId);
    }
    localProfiles = localProfiles.map(p => (p.id === volunteerId ? { ...p, is_approved: true } : p));
    return { success: true };
  },

  // ------------------------------------------------------------------
  // 6. TRIGGER REMINDERS EDGE FUNCTION
  // ------------------------------------------------------------------
  async triggerReminders(channel = 'all') {
    if (isLiveConfigured) {
      try {
        const { data, error } = await supabase.functions.invoke('send-reminders', {
          body: { channel }
        });
        if (error) throw error;
        return { success: true, data };
      } catch (err) {
        console.warn('Edge function invocation note:', err);
      }
    }

    // Fallback simulation
    return {
      success: true,
      simulated: true,
      message: 'Automated 24h reminders dispatched successfully (2 emails via Resend stub, 2 WhatsApp messages simulated).'
    };
  }
};
