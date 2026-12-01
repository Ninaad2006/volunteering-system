-- ====================================================================
-- Old-Age Home Volunteer Coordination Program: Initial Schema
-- Migration: 001_initial_schema.sql
-- ====================================================================

-- Enable UUID extension if not already available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------------------
-- 1. PROFILES TABLE (Linked with Supabase auth.users)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('volunteer', 'coordinator', 'admin')),
    full_name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    location TEXT, -- Area/Neighborhood or City (e.g., 'Malleshwaram, Bengaluru')
    is_approved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for role lookup and approval queries
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_approved ON public.profiles(is_approved);

-- --------------------------------------------------------------------
-- 2. VOLUNTEER DETAILS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.volunteer_details (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    skills TEXT[] NOT NULL DEFAULT '{}',
    languages TEXT[] NOT NULL DEFAULT '{}',
    availability JSONB NOT NULL DEFAULT '{"weekdays": [], "time_slots": []}',
    pincode TEXT,
    reliability_score NUMERIC(5, 2) NOT NULL DEFAULT 100.00 CHECK (reliability_score >= 0 AND reliability_score <= 100),
    total_hours NUMERIC(7, 2) NOT NULL DEFAULT 0.00 CHECK (total_hours >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- --------------------------------------------------------------------
-- 3. HOMES TABLE (Old-Age Homes registered by Coordinators)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.homes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    coordinator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    pincode TEXT NOT NULL,
    contact_phone TEXT,
    contact_email TEXT,
    capacity INT DEFAULT 50,
    description TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_homes_coordinator_id ON public.homes(coordinator_id);
CREATE INDEX IF NOT EXISTS idx_homes_is_verified ON public.homes(is_verified);
CREATE INDEX IF NOT EXISTS idx_homes_pincode ON public.homes(pincode);

-- --------------------------------------------------------------------
-- 4. OPPORTUNITIES TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    home_id UUID NOT NULL REFERENCES public.homes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('recurring', 'one-off', 'support_task')),
    required_skills TEXT[] NOT NULL DEFAULT '{}',
    required_languages TEXT[] NOT NULL DEFAULT '{}',
    event_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slots_total INT NOT NULL CHECK (slots_total > 0),
    slots_filled INT NOT NULL DEFAULT 0 CHECK (slots_filled >= 0),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT valid_times CHECK (end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_opportunities_home_id ON public.opportunities(home_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_status_date ON public.opportunities(status, event_date);
CREATE INDEX IF NOT EXISTS idx_opportunities_event_date ON public.opportunities(event_date);

-- --------------------------------------------------------------------
-- 5. BOOKINGS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    volunteer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    match_score NUMERIC(5, 2) DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'waitlisted', 'cancelled', 'attended', 'no_show')),
    hours_logged NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (hours_logged >= 0),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_volunteer_opportunity UNIQUE (opportunity_id, volunteer_id)
);

CREATE INDEX IF NOT EXISTS idx_bookings_opportunity_id ON public.bookings(opportunity_id);
CREATE INDEX IF NOT EXISTS idx_bookings_volunteer_id ON public.bookings(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);

-- --------------------------------------------------------------------
-- 6. FEEDBACK TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    given_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comments TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_feedback_booking_id ON public.feedback(booking_id);
CREATE INDEX IF NOT EXISTS idx_feedback_given_by ON public.feedback(given_by);

-- ====================================================================
-- HELPER FUNCTIONS FOR SECURITY DEFINER ROLE CHECKS (Avoids RLS recursion)
-- ====================================================================

CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role FROM public.profiles WHERE id = (SELECT auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE((SELECT role = 'admin' FROM public.profiles WHERE id = (SELECT auth.uid())), FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_approved_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE((SELECT is_approved FROM public.profiles WHERE id = (SELECT auth.uid())), FALSE);
$$;

-- ====================================================================
-- BUSINESS LOGIC TRIGGERS & PROCEDURES
-- ====================================================================

-- A. Auto-handle User Profile Creation on Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    user_role TEXT;
    user_name TEXT;
    user_phone TEXT;
    user_location TEXT;
    auto_approve BOOLEAN;
BEGIN
    user_role := COALESCE(new.raw_user_meta_data->>'role', 'volunteer');
    user_name := COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));
    user_phone := new.raw_user_meta_data->>'phone';
    user_location := new.raw_user_meta_data->>'location';
    
    -- Admins can be pre-approved if designated, otherwise false
    auto_approve := (user_role = 'admin');

    INSERT INTO public.profiles (id, role, full_name, email, phone, location, is_approved)
    VALUES (new.id, user_role, user_name, new.email, user_phone, user_location, auto_approve)
    ON CONFLICT (id) DO NOTHING;

    -- If volunteer, initialize volunteer_details
    IF user_role = 'volunteer' THEN
        INSERT INTO public.volunteer_details (user_id, skills, languages, availability, pincode)
        VALUES (
            new.id,
            COALESCE(ARRAY(SELECT jsonb_array_elements_text(new.raw_user_meta_data->'skills')), ARRAY[]::text[]),
            COALESCE(ARRAY(SELECT jsonb_array_elements_text(new.raw_user_meta_data->'languages')), ARRAY['English']::text[]),
            COALESCE(new.raw_user_meta_data->'availability', '{"weekdays": ["Saturday", "Sunday"], "time_slots": ["Morning", "Afternoon"]}'::jsonb),
            new.raw_user_meta_data->>'pincode'
        )
        ON CONFLICT (user_id) DO NOTHING;
    END IF;

    RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- B. Smart Booking & Waitlist Trigger
-- 1) When booking is inserted as 'confirmed', increment slots_filled; if full, set status to 'full'
-- 2) When 'confirmed' booking is cancelled, promote earliest 'waitlisted' volunteer
CREATE OR REPLACE FUNCTION public.handle_booking_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    earliest_waitlisted_id UUID;
    total_slots INT;
    current_confirmed INT;
BEGIN
    -- Read current opportunity slots
    SELECT slots_total INTO total_slots FROM public.opportunities WHERE id = COALESCE(new.opportunity_id, old.opportunity_id);

    -- CASE 1: Cancellation of a confirmed booking
    IF (TG_OP = 'UPDATE' AND old.status = 'confirmed' AND new.status = 'cancelled') THEN
        -- Find earliest waitlisted booking
        SELECT id INTO earliest_waitlisted_id
        FROM public.bookings
        WHERE opportunity_id = new.opportunity_id AND status = 'waitlisted'
        ORDER BY created_at ASC
        LIMIT 1;

        IF earliest_waitlisted_id IS NOT NULL THEN
            -- Promote waitlisted booking to confirmed
            UPDATE public.bookings
            SET status = 'confirmed', updated_at = now()
            WHERE id = earliest_waitlisted_id;
            -- slots_filled remains unchanged because 1 cancelled, 1 promoted
        ELSE
            -- No one on waitlist, decrement slots_filled
            UPDATE public.opportunities
            SET slots_filled = GREATEST(0, slots_filled - 1),
                status = 'open',
                updated_at = now()
            WHERE id = new.opportunity_id;
        END IF;

    -- CASE 2: New confirmed booking inserted
    ELSIF (TG_OP = 'INSERT' AND new.status = 'confirmed') THEN
        SELECT COUNT(*) INTO current_confirmed
        FROM public.bookings
        WHERE opportunity_id = new.opportunity_id AND status = 'confirmed';

        UPDATE public.opportunities
        SET slots_filled = current_confirmed,
            status = CASE WHEN current_confirmed >= total_slots THEN 'full' ELSE 'open' END,
            updated_at = now()
        WHERE id = new.opportunity_id;

    -- CASE 3: Status updated to attended or no_show (does not free up confirmed slot)
    ELSIF (TG_OP = 'UPDATE' AND old.status <> new.status) THEN
        SELECT COUNT(*) INTO current_confirmed
        FROM public.bookings
        WHERE opportunity_id = new.opportunity_id AND status IN ('confirmed', 'attended');

        UPDATE public.opportunities
        SET slots_filled = current_confirmed,
            status = CASE 
                WHEN current_confirmed >= total_slots THEN 'full'
                WHEN status = 'completed' THEN 'completed'
                ELSE 'open' 
            END,
            updated_at = now()
        WHERE id = new.opportunity_id;
    END IF;

    RETURN COALESCE(new, old);
END;
$$;

DROP TRIGGER IF EXISTS on_booking_status_changed ON public.bookings;
CREATE TRIGGER on_booking_status_changed
    AFTER INSERT OR UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION public.handle_booking_changes();

-- C. 1-Click Attendance Check-In Procedure
CREATE OR REPLACE FUNCTION public.checkin_attendance(
    p_booking_id UUID,
    p_status TEXT, -- 'attended' or 'no_show'
    p_hours_override NUMERIC DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_booking RECORD;
    v_opp RECORD;
    v_hours NUMERIC(5, 2);
    v_vol_id UUID;
BEGIN
    SELECT * INTO v_booking FROM public.bookings WHERE id = p_booking_id;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Booking not found');
    END IF;

    SELECT * INTO v_opp FROM public.opportunities WHERE id = v_booking.opportunity_id;

    -- Calculate hours if not overridden
    IF p_hours_override IS NOT NULL THEN
        v_hours := p_hours_override;
    ELSE
        v_hours := ROUND(EXTRACT(EPOCH FROM (v_opp.end_time - v_opp.start_time)) / 3600.0, 2);
    END IF;

    -- Update booking status
    IF p_status = 'attended' THEN
        UPDATE public.bookings
        SET status = 'attended',
            hours_logged = v_hours,
            updated_at = now()
        WHERE id = p_booking_id;

        -- Increment volunteer total_hours
        UPDATE public.volunteer_details
        SET total_hours = total_hours + v_hours,
            updated_at = now()
        WHERE user_id = v_booking.volunteer_id;

        RETURN jsonb_build_object('success', true, 'status', 'attended', 'hours_logged', v_hours);
    
    ELSIF p_status = 'no_show' THEN
        UPDATE public.bookings
        SET status = 'no_show',
            hours_logged = 0.00,
            updated_at = now()
        WHERE id = p_booking_id;

        -- Slightly adjust reliability score for no-show (penalty of 10 points)
        UPDATE public.volunteer_details
        SET reliability_score = GREATEST(0.00, reliability_score - 10.00),
            updated_at = now()
        WHERE user_id = v_booking.volunteer_id;

        RETURN jsonb_build_object('success', true, 'status', 'no_show', 'reliability_deducted', 10);
    ELSE
        RETURN jsonb_build_object('success', false, 'error', 'Invalid status. Must be attended or no_show.');
    END IF;
END;
$$;

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES POLICIES
-- Public/Authenticated users can view approved profiles (or coordinators can see volunteers)
CREATE POLICY "Profiles viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (
    id = (SELECT auth.uid()) OR
    is_approved = TRUE OR
    (SELECT public.is_admin())
);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY "Admins have full access to profiles"
ON public.profiles FOR ALL
TO authenticated
USING ((SELECT public.is_admin()));

-- 2. VOLUNTEER DETAILS POLICIES
CREATE POLICY "Volunteers view their own details"
ON public.volunteer_details FOR SELECT
TO authenticated
USING (
    user_id = (SELECT auth.uid()) OR
    (SELECT public.is_admin()) OR
    -- Coordinators can view volunteer details for applicants
    EXISTS (
        SELECT 1 FROM public.bookings b
        JOIN public.opportunities o ON o.id = b.opportunity_id
        JOIN public.homes h ON h.id = o.home_id
        WHERE b.volunteer_id = volunteer_details.user_id AND h.coordinator_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Volunteers can update own details"
ON public.volunteer_details FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Admins manage volunteer details"
ON public.volunteer_details FOR ALL
TO authenticated
USING ((SELECT public.is_admin()));

-- 3. HOMES POLICIES
CREATE POLICY "Verified homes viewable by everyone authenticated"
ON public.homes FOR SELECT
TO authenticated
USING (
    is_verified = TRUE OR
    coordinator_id = (SELECT auth.uid()) OR
    (SELECT public.is_admin())
);

CREATE POLICY "Coordinators can create homes"
ON public.homes FOR INSERT
TO authenticated
WITH CHECK (
    coordinator_id = (SELECT auth.uid()) AND
    (SELECT public.get_auth_role()) = 'coordinator'
);

CREATE POLICY "Coordinators can update their own homes"
ON public.homes FOR UPDATE
TO authenticated
USING (coordinator_id = (SELECT auth.uid()))
WITH CHECK (coordinator_id = (SELECT auth.uid()));

CREATE POLICY "Admins manage all homes"
ON public.homes FOR ALL
TO authenticated
USING ((SELECT public.is_admin()));

-- 4. OPPORTUNITIES POLICIES
CREATE POLICY "Anyone can view open opportunities of verified homes"
ON public.opportunities FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.homes h 
        WHERE h.id = opportunities.home_id AND (h.is_verified = TRUE OR h.coordinator_id = (SELECT auth.uid()))
    ) OR
    (SELECT public.is_admin())
);

CREATE POLICY "Coordinators can insert opportunities for their homes"
ON public.opportunities FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.homes h 
        WHERE h.id = home_id AND h.coordinator_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Coordinators can update their own opportunities"
ON public.opportunities FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.homes h 
        WHERE h.id = home_id AND h.coordinator_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Coordinators can delete their opportunities"
ON public.opportunities FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.homes h 
        WHERE h.id = home_id AND h.coordinator_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Admins manage all opportunities"
ON public.opportunities FOR ALL
TO authenticated
USING ((SELECT public.is_admin()));

-- 5. BOOKINGS POLICIES
CREATE POLICY "Volunteers can view their own bookings"
ON public.bookings FOR SELECT
TO authenticated
USING (
    volunteer_id = (SELECT auth.uid()) OR
    EXISTS (
        SELECT 1 FROM public.opportunities o
        JOIN public.homes h ON h.id = o.home_id
        WHERE o.id = bookings.opportunity_id AND h.coordinator_id = (SELECT auth.uid())
    ) OR
    (SELECT public.is_admin())
);

CREATE POLICY "Approved volunteers can create bookings"
ON public.bookings FOR INSERT
TO authenticated
WITH CHECK (
    volunteer_id = (SELECT auth.uid()) AND
    (SELECT public.is_approved_user())
);

CREATE POLICY "Volunteers can cancel their own bookings"
ON public.bookings FOR UPDATE
TO authenticated
USING (
    volunteer_id = (SELECT auth.uid()) OR
    EXISTS (
        SELECT 1 FROM public.opportunities o
        JOIN public.homes h ON h.id = o.home_id
        WHERE o.id = bookings.opportunity_id AND h.coordinator_id = (SELECT auth.uid())
    ) OR
    (SELECT public.is_admin())
);

CREATE POLICY "Admins manage all bookings"
ON public.bookings FOR ALL
TO authenticated
USING ((SELECT public.is_admin()));

-- 6. FEEDBACK POLICIES
CREATE POLICY "View feedback for participant bookings"
ON public.feedback FOR SELECT
TO authenticated
USING (
    given_by = (SELECT auth.uid()) OR
    EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.id = feedback.booking_id AND b.volunteer_id = (SELECT auth.uid())
    ) OR
    (SELECT public.is_admin())
);

CREATE POLICY "Create feedback for attended bookings"
ON public.feedback FOR INSERT
TO authenticated
WITH CHECK (
    given_by = (SELECT auth.uid()) AND
    EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.id = booking_id AND (b.volunteer_id = (SELECT auth.uid()) OR EXISTS (
            SELECT 1 FROM public.opportunities o
            JOIN public.homes h ON h.id = o.home_id
            WHERE o.id = b.opportunity_id AND h.coordinator_id = (SELECT auth.uid())
        ))
    )
);
