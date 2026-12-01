import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_PROFILES, INITIAL_VOLUNTEER_DETAILS, INITIAL_HOMES } from '../data/mockData';
import { supabase, isLiveConfigured } from '../api/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Load registered user accounts from localStorage (fallback/demo store)
  const [registeredAccounts, setRegisteredAccounts] = useState(() => {
    const saved = localStorage.getItem('snehseva_registered_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const emails = new Set(parsed.map(u => u.email.toLowerCase()));
        INITIAL_PROFILES.forEach(initP => {
          if (!emails.has(initP.email.toLowerCase())) {
            parsed.push(initP);
          }
        });
        return parsed;
      } catch {
        return INITIAL_PROFILES;
      }
    }
    return INITIAL_PROFILES;
  });

  // Load volunteer details dictionary from localStorage
  const [allVolunteerDetails, setAllVolunteerDetails] = useState(() => {
    const saved = localStorage.getItem('snehseva_volunteer_details');
    return saved ? JSON.parse(saved) : INITIAL_VOLUNTEER_DETAILS;
  });

  // Current session — always starts at /login unless a session is saved
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('snehseva_current_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('snehseva_current_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [volunteerDetails, setVolunteerDetails] = useState(() => {
    if (profile?.id && allVolunteerDetails[profile.id]) {
      return allVolunteerDetails[profile.id];
    }
    return null;
  });

  const [sessionSource, setSessionSource] = useState(() => {
    return localStorage.getItem('snehseva_session_source') || (isLiveConfigured ? 'supabase' : 'demo');
  });

  const [loading, setLoading] = useState(isLiveConfigured);

  // Sync registered accounts & volunteer details to localStorage
  useEffect(() => {
    localStorage.setItem('snehseva_registered_accounts', JSON.stringify(registeredAccounts));
  }, [registeredAccounts]);

  useEffect(() => {
    localStorage.setItem('snehseva_volunteer_details', JSON.stringify(allVolunteerDetails));
  }, [allVolunteerDetails]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('snehseva_current_session', JSON.stringify(user));
    } else {
      localStorage.removeItem('snehseva_current_session');
    }
  }, [user]);

  useEffect(() => {
    if (profile) {
      localStorage.setItem('snehseva_current_profile', JSON.stringify(profile));
    } else {
      localStorage.removeItem('snehseva_current_profile');
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('snehseva_session_source', sessionSource);
  }, [sessionSource]);

  // Helper to hydrate profile + volunteer details from Supabase user
  const hydrateSupabaseUser = async (authUser) => {
    if (!authUser) return;

    const meta = authUser.user_metadata || {};
    let dbProfile = null;
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();
      dbProfile = data;
    } catch {
      // Fallback to metadata if profiles table is unreachable
    }

    const resolvedProfile = dbProfile || {
      id: authUser.id,
      role: meta.role || 'volunteer',
      full_name: meta.full_name || authUser.email?.split('@')[0] || 'User',
      email: authUser.email,
      phone: meta.phone || '',
      location: meta.location || 'Bengaluru',
      pincode: meta.pincode || '560001',
      is_approved: meta.role === 'admin' ? true : false
    };

    setUser(authUser);
    setProfile(resolvedProfile);
    setSessionSource('supabase');

    if (resolvedProfile.role === 'volunteer') {
      try {
        const { data: vData } = await supabase
          .from('volunteer_details')
          .select('*')
          .eq('user_id', authUser.id)
          .maybeSingle();
        if (vData) {
          setVolunteerDetails(vData);
        } else {
          setVolunteerDetails(
            allVolunteerDetails[authUser.id] || {
              user_id: authUser.id,
              skills: meta.skills || ['Companionship'],
              languages: meta.languages || ['Kannada', 'English'],
              availability: meta.availability || { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning'] },
              pincode: meta.pincode || '560001',
              reliability_score: 100,
              total_hours: 0
            }
          );
        }
      } catch {
        setVolunteerDetails(allVolunteerDetails[authUser.id] || null);
      }
    } else {
      setVolunteerDetails(null);
    }
  };

  // Restore & subscribe to live Supabase Auth session
  useEffect(() => {
    if (!isLiveConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!mounted) return;
        if (session?.user) {
          await hydrateSupabaseUser(session.user);
        }
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_IN' && session?.user) {
        await hydrateSupabaseUser(session.user);
      } else if (event === 'SIGNED_OUT') {
        // Only clear if the current session was a supabase session
        if (localStorage.getItem('snehseva_session_source') === 'supabase') {
          setUser(null);
          setProfile(null);
          setVolunteerDetails(null);
        }
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // 1-Click Persona Switcher (Demo convenience)
  const selectDemoUser = (role = 'volunteer') => {
    let mockUser;
    if (role === 'admin') {
      mockUser = registeredAccounts.find(p => p.role === 'admin') || INITIAL_PROFILES[0];
    } else if (role === 'coordinator') {
      mockUser = registeredAccounts.find(p => p.role === 'coordinator') || INITIAL_PROFILES[1];
    } else {
      mockUser = registeredAccounts.find(p => p.role === 'volunteer' && p.is_approved) || INITIAL_PROFILES[6];
    }

    const sessionObj = {
      id: mockUser.id,
      email: mockUser.email,
      user_metadata: { full_name: mockUser.full_name, role: mockUser.role }
    };

    setUser(sessionObj);
    setProfile(mockUser);
    setSessionSource('demo');

    if (mockUser.role === 'volunteer') {
      setVolunteerDetails(allVolunteerDetails[mockUser.id] || null);
    } else {
      setVolunteerDetails(null);
    }
  };

  // Real Password-Protected Login (Supabase Auth first, then local demo accounts fallback)
  const login = async (email, password) => {
    setLoading(true);
    try {
      const trimmedEmail = (email || '').trim().toLowerCase();

      // 1. Try live Supabase Auth when configured
      if (isLiveConfigured) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password
        });

        if (!error && data?.user) {
          await hydrateSupabaseUser(data.user);
          const resolvedRole = data.user.user_metadata?.role || 'volunteer';
          return { success: true, role: resolvedRole, source: 'supabase' };
        }

        // If it's a real Supabase error other than invalid credentials (e.g. email not confirmed)
        if (error && !error.message.toLowerCase().includes('invalid login credentials')) {
          return { success: false, error: error.message };
        }
      }

      // 2. Fallback to local demo / seeded accounts
      const userMatch = registeredAccounts.find(
        u => u.email.toLowerCase() === trimmedEmail
      );

      if (!userMatch) {
        return {
          success: false,
          error: `No account found for "${email}". Please verify your email or register a new account.`
        };
      }

      if (userMatch.password && userMatch.password !== password) {
        return {
          success: false,
          error: 'Incorrect password. Please verify and try again.'
        };
      }

      const sessionObj = {
        id: userMatch.id,
        email: userMatch.email,
        user_metadata: { full_name: userMatch.full_name, role: userMatch.role }
      };

      setUser(sessionObj);
      setProfile(userMatch);
      setSessionSource('demo');

      if (userMatch.role === 'volunteer') {
        const details = allVolunteerDetails[userMatch.id] || {
          user_id: userMatch.id,
          skills: ['Companionship'],
          languages: ['Kannada', 'English'],
          availability: { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning'] },
          pincode: userMatch.pincode || '560003',
          reliability_score: 100,
          total_hours: 0
        };
        setVolunteerDetails(details);
      } else {
        setVolunteerDetails(null);
      }

      return { success: true, role: userMatch.role, source: 'demo' };
    } finally {
      setLoading(false);
    }
  };

  // Real Registration Process (Supabase Auth + local persistence)
  const register = async ({
    email,
    password,
    full_name,
    role,
    phone,
    location,
    pincode,
    skills,
    languages,
    availability,
    homeName,
    capacity
  }) => {
    setLoading(true);
    try {
      const trimmedEmail = (email || '').trim().toLowerCase();
      let newId = 'user-' + Date.now();
      let usedSupabase = false;
      let needsEmailConfirmation = false;

      if (isLiveConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              full_name,
              role,
              phone: phone || '+91 98450 00000',
              location: location || 'Bengaluru',
              pincode: pincode || '560001',
              skills: skills || ['Companionship'],
              languages: languages || ['English', 'Kannada'],
              availability: availability || { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning'] }
            }
          }
        });

        if (error) {
          return {
            success: false,
            error: error.message
          };
        }

        if (data?.user) {
          newId = data.user.id;
          usedSupabase = true;
          needsEmailConfirmation = !data.session;

          // If session is immediately active, persist volunteer_details / home to Supabase
          if (data.session) {
            if (role === 'volunteer') {
              await supabase
                .from('volunteer_details')
                .upsert({
                  user_id: newId,
                  skills: skills || ['Companionship'],
                  languages: languages || ['English', 'Kannada'],
                  availability: availability || { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning'] },
                  pincode: pincode || '560001'
                })
                .catch(() => {});
            } else if (role === 'coordinator' && homeName) {
              await supabase
                .from('homes')
                .insert({
                  coordinator_id: newId,
                  name: homeName,
                  address: location || 'Bengaluru',
                  pincode: pincode || '560001',
                  contact_phone: phone || '+91 80 2334 0000',
                  contact_email: trimmedEmail,
                  capacity: parseInt(capacity) || 40,
                  description: `Care residence managed by coordinator ${full_name}.`,
                  is_verified: false
                })
                .catch(() => {});
            }
          }
        }
      } else {
        const existing = registeredAccounts.find(u => u.email.toLowerCase() === trimmedEmail);
        if (existing) {
          return {
            success: false,
            error: `An account with email "${email}" is already registered. Please sign in instead.`
          };
        }
      }

      const newProfile = {
        id: newId,
        role,
        full_name,
        email: trimmedEmail,
        password,
        phone: phone || '+91 98450 00000',
        location: location || 'Bengaluru',
        pincode: pincode || '560001',
        is_approved: role === 'admin'
      };

      setRegisteredAccounts(prev => {
        const filtered = prev.filter(u => u.email.toLowerCase() !== trimmedEmail);
        return [...filtered, newProfile];
      });

      if (role === 'volunteer') {
        const newDetails = {
          user_id: newId,
          skills: skills || ['Companionship'],
          languages: languages || ['English', 'Kannada'],
          availability: availability || { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning'] },
          pincode: pincode || '560001',
          reliability_score: 100,
          total_hours: 0
        };
        setAllVolunteerDetails(prev => ({ ...prev, [newId]: newDetails }));
        setVolunteerDetails(newDetails);
      }

      if (role === 'coordinator' && homeName) {
        const savedHomes = localStorage.getItem('snehseva_homes');
        const homesList = savedHomes ? JSON.parse(savedHomes) : [...INITIAL_HOMES];
        const newHome = {
          id: 'home-' + Date.now(),
          coordinator_id: newId,
          name: homeName,
          address: location || 'Bengaluru',
          pincode: pincode || '560001',
          contact_phone: phone || '+91 80 2334 0000',
          contact_email: trimmedEmail,
          capacity: parseInt(capacity) || 40,
          description: `Care residence managed by coordinator ${full_name}.`,
          is_verified: false
        };
        homesList.push(newHome);
        localStorage.setItem('snehseva_homes', JSON.stringify(homesList));
        sessionStorage.setItem('snehseva_homes', JSON.stringify(homesList));
      }

      // If email confirmation is required by Supabase, don't auto-sign-in
      if (!needsEmailConfirmation) {
        const sessionObj = {
          id: newId,
          email: trimmedEmail,
          user_metadata: { full_name, role }
        };
        setUser(sessionObj);
        setProfile(newProfile);
        setSessionSource(usedSupabase ? 'supabase' : 'demo');
      }

      return {
        success: true,
        role,
        needsEmailConfirmation,
        source: usedSupabase ? 'supabase' : 'demo'
      };
    } finally {
      setLoading(false);
    }
  };

  // Password Reset flow (Supabase Auth)
  const resetPassword = async (email) => {
    const trimmedEmail = (email || '').trim().toLowerCase();
    if (!trimmedEmail) {
      return { success: false, error: 'Please enter your email address first.' };
    }
    if (isLiveConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/login`
      });
      if (error) {
        return { success: false, error: error.message };
      }
      return {
        success: true,
        message: `Password reset instructions sent to ${trimmedEmail}. Check your inbox.`
      };
    }
    return {
      success: true,
      message: `Demo mode: Check the Quick Demo Accounts panel to sign in with preset passwords.`
    };
  };

  const logout = async () => {
    if (isLiveConfigured) {
      await supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
    setProfile(null);
    setVolunteerDetails(null);
    localStorage.removeItem('snehseva_current_session');
    localStorage.removeItem('snehseva_current_profile');
    localStorage.removeItem('snehseva_session_source');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        volunteerDetails,
        loading,
        isLiveAuth: isLiveConfigured,
        sessionSource,
        isApproved: profile?.is_approved ?? false,
        role: profile?.role || 'volunteer',
        registeredAccounts,
        login,
        register,
        resetPassword,
        logout,
        selectDemoUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
