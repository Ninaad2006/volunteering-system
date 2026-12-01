import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_PROFILES,
  INITIAL_VOLUNTEER_DETAILS,
  INITIAL_HOMES,
  INITIAL_OPPORTUNITIES,
  INITIAL_BOOKINGS
} from '../data/mockData';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  // Load from sessionStorage if available so state persists across role switching
  const [profiles, setProfiles] = useState(() => {
    const saved = sessionStorage.getItem('snehseva_profiles');
    return saved ? JSON.parse(saved) : INITIAL_PROFILES;
  });

  const [homes, setHomes] = useState(() => {
    const saved = sessionStorage.getItem('snehseva_homes');
    return saved ? JSON.parse(saved) : INITIAL_HOMES;
  });

  const [opportunities, setOpportunities] = useState(() => {
    const saved = sessionStorage.getItem('snehseva_opportunities');
    return saved ? JSON.parse(saved) : INITIAL_OPPORTUNITIES;
  });

  const [bookings, setBookings] = useState(() => {
    const saved = sessionStorage.getItem('snehseva_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  // Sync state to sessionStorage whenever updated
  useEffect(() => {
    sessionStorage.setItem('snehseva_profiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    sessionStorage.setItem('snehseva_homes', JSON.stringify(homes));
  }, [homes]);

  useEffect(() => {
    sessionStorage.setItem('snehseva_opportunities', JSON.stringify(opportunities));
  }, [opportunities]);

  useEffect(() => {
    sessionStorage.setItem('snehseva_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Book an opportunity (confirm or waitlist)
  const bookOpportunity = (opportunityId, volunteerId, matchScore, requestedStatus = null) => {
    const opp = opportunities.find(o => o.id === opportunityId);
    if (!opp) return { success: false, error: 'Opportunity not found' };

    const isFull = opp.slots_filled >= opp.slots_total;
    const finalStatus = requestedStatus || (isFull ? 'waitlisted' : 'confirmed');

    const newBooking = {
      id: 'booking-' + Date.now(),
      opportunity_id: opportunityId,
      volunteer_id: volunteerId,
      match_score: matchScore,
      status: finalStatus,
      hours_logged: 0,
      created_at: new Date().toISOString()
    };

    setBookings(prev => [...prev, newBooking]);

    if (finalStatus === 'confirmed') {
      setOpportunities(prev =>
        prev.map(o => {
          if (o.id === opportunityId) {
            const newFilled = o.slots_filled + 1;
            return {
              ...o,
              slots_filled: newFilled,
              status: newFilled >= o.slots_total ? 'full' : 'open'
            };
          }
          return o;
        })
      );
    }

    return { success: true, status: finalStatus, booking: newBooking };
  };

  // Cancel booking with automated promotion of earliest waitlisted
  const cancelBooking = (bookingId, opportunityId) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return { success: false };

    const wasConfirmed = booking.status === 'confirmed';
    const waitlisted = bookings.find(
      b => b.opportunity_id === opportunityId && b.status === 'waitlisted' && b.id !== bookingId
    );

    if (wasConfirmed && waitlisted) {
      // Auto-promote earliest waitlisted volunteer
      setBookings(prev =>
        prev.map(b => {
          if (b.id === bookingId) return { ...b, status: 'cancelled' };
          if (b.id === waitlisted.id) return { ...b, status: 'confirmed' };
          return b;
        })
      );
      return { success: true, autoPromoted: waitlisted };
    } else {
      setBookings(prev =>
        prev.map(b => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
      if (wasConfirmed) {
        setOpportunities(prev =>
          prev.map(o => {
            if (o.id === opportunityId) {
              const newFilled = Math.max(0, o.slots_filled - 1);
              return {
                ...o,
                slots_filled: newFilled,
                status: 'open'
              };
            }
            return o;
          })
        );
      }
      return { success: true, autoPromoted: null };
    }
  };

  // Coordinator Manual Promotion
  const manualPromote = (bookingId, opportunityId) => {
    setBookings(prev =>
      prev.map(b => (b.id === bookingId ? { ...b, status: 'confirmed' } : b))
    );
    setOpportunities(prev =>
      prev.map(opp => {
        if (opp.id === opportunityId) {
          const newFilled = opp.slots_filled + 1;
          return {
            ...opp,
            slots_filled: newFilled,
            slots_total: Math.max(opp.slots_total, newFilled),
            status: 'full'
          };
        }
        return opp;
      })
    );
  };

  // Coordinator Add Slot
  const addSlot = (opportunityId) => {
    setOpportunities(prev =>
      prev.map(opp => {
        if (opp.id === opportunityId) {
          const newTotal = opp.slots_total + 1;
          return {
            ...opp,
            slots_total: newTotal,
            status: opp.slots_filled >= newTotal ? 'full' : 'open'
          };
        }
        return opp;
      })
    );
  };

  // Check in Attendance
  const checkinAttendance = (bookingId, status) => {
    const hours = status === 'attended' ? 2.0 : 0.0;
    setBookings(prev =>
      prev.map(b => {
        if (b.id === bookingId) {
          return { ...b, status, hours_logged: hours };
        }
        return b;
      })
    );
    return { success: true, status, hours };
  };

  // Create Opportunity
  const createOpportunity = (oppData) => {
    const newOpp = {
      id: 'opp-' + Date.now(),
      ...oppData,
      slots_filled: 0,
      status: 'open',
      created_at: new Date().toISOString()
    };
    setOpportunities(prev => [newOpp, ...prev]);
    return newOpp;
  };

  // Reset to default seed
  const resetDemoData = () => {
    sessionStorage.clear();
    setProfiles(INITIAL_PROFILES);
    setHomes(INITIAL_HOMES);
    setOpportunities(INITIAL_OPPORTUNITIES);
    setBookings(INITIAL_BOOKINGS);
  };

  return (
    <DataContext.Provider
      value={{
        profiles,
        setProfiles,
        homes,
        setHomes,
        opportunities,
        setOpportunities,
        bookings,
        setBookings,
        bookOpportunity,
        cancelBooking,
        manualPromote,
        addSlot,
        checkinAttendance,
        createOpportunity,
        resetDemoData
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
