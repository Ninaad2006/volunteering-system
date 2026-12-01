-- ====================================================================
-- Old-Age Home Volunteer Coordination Program: Match Score Engine
-- Migration: 002_match_score_function.sql
-- ====================================================================

-- 1. SERVER-SIDE MATCH SCORE CALCULATION FUNCTION (0 - 100%)
-- Calculates compatibility between a volunteer and an opportunity:
-- - Languages: 35%
-- - Skills: 30%
-- - Location & Day Availability: 20% (10% pincode + 10% weekday)
-- - Reliability Score: 15%

CREATE OR REPLACE FUNCTION public.calculate_match_score(
    p_volunteer_id UUID,
    p_opportunity_id UUID
)
RETURNS NUMERIC
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_skills TEXT[];
    v_languages TEXT[];
    v_availability JSONB;
    v_pincode TEXT;
    v_reliability NUMERIC;
    
    o_skills TEXT[];
    o_languages TEXT[];
    o_date DATE;
    o_home_pincode TEXT;
    
    score_lang NUMERIC := 0.0;
    score_skills NUMERIC := 0.0;
    score_loc NUMERIC := 0.0;
    score_avail NUMERIC := 0.0;
    score_rel NUMERIC := 0.0;
    
    matched_lang_count INT := 0;
    req_lang_count INT := 0;
    
    matched_skill_count INT := 0;
    req_skill_count INT := 0;
    
    event_day_name TEXT;
    total_score NUMERIC := 0.0;
BEGIN
    -- 1. Fetch volunteer attributes
    SELECT vd.skills, vd.languages, vd.availability, vd.pincode, vd.reliability_score
    INTO v_skills, v_languages, v_availability, v_pincode, v_reliability
    FROM public.volunteer_details vd
    WHERE vd.user_id = p_volunteer_id;
    
    IF NOT FOUND THEN
        RETURN 0.00;
    END IF;

    -- 2. Fetch opportunity attributes
    SELECT o.required_skills, o.required_languages, o.event_date, h.pincode
    INTO o_skills, o_languages, o_date, o_home_pincode
    FROM public.opportunities o
    JOIN public.homes h ON h.id = o.home_id
    WHERE o.id = p_opportunity_id;
    
    IF NOT FOUND THEN
        RETURN 0.00;
    END IF;

    -- A. Languages Score (35%)
    req_lang_count := COALESCE(array_length(o_languages, 1), 0);
    IF req_lang_count = 0 THEN
        score_lang := 35.0;
    ELSE
        SELECT COUNT(*) INTO matched_lang_count
        FROM unnest(o_languages) req_l
        WHERE EXISTS (
            SELECT 1 FROM unnest(v_languages) vol_l 
            WHERE lower(trim(vol_l)) = lower(trim(req_l))
        );
        score_lang := ROUND((matched_lang_count::NUMERIC / req_lang_count::NUMERIC) * 35.0, 2);
    END IF;

    -- B. Skills Score (30%)
    req_skill_count := COALESCE(array_length(o_skills, 1), 0);
    IF req_skill_count = 0 THEN
        score_skills := 30.0;
    ELSE
        SELECT COUNT(*) INTO matched_skill_count
        FROM unnest(o_skills) req_s
        WHERE EXISTS (
            SELECT 1 FROM unnest(v_skills) vol_s 
            WHERE lower(trim(vol_s)) = lower(trim(req_s))
        );
        score_skills := ROUND((matched_skill_count::NUMERIC / req_skill_count::NUMERIC) * 30.0, 2);
    END IF;

    -- C. Location Score (10%)
    IF v_pincode IS NOT NULL AND o_home_pincode IS NOT NULL THEN
        IF v_pincode = o_home_pincode THEN
            score_loc := 10.0;
        ELSIF substring(v_pincode from 1 for 4) = substring(o_home_pincode from 1 for 4) THEN
            score_loc := 7.0; -- Same Bengaluru sub-district
        ELSE
            score_loc := 4.0;
        END IF;
    ELSE
        score_loc := 5.0;
    END IF;

    -- D. Availability Score (10%)
    IF o_date IS NOT NULL AND v_availability ? 'weekdays' THEN
        event_day_name := to_char(o_date, 'FMDay'); -- e.g. 'Saturday'
        IF v_availability->'weekdays' ? event_day_name THEN
            score_avail := 10.0;
        ELSE
            score_avail := 3.0;
        END IF;
    ELSE
        score_avail := 5.0;
    END IF;

    -- E. Reliability Score (15%)
    score_rel := ROUND((COALESCE(v_reliability, 100.0) / 100.0) * 15.0, 2);

    total_score := ROUND(score_lang + score_skills + score_loc + score_avail + score_rel, 2);
    
    RETURN LEAST(100.00, GREATEST(0.00, total_score));
END;
$$;

-- 2. RPC TO FETCH OPPORTUNITIES SORTED BY MATCH SCORE
CREATE OR REPLACE FUNCTION public.get_matched_opportunities(
    p_volunteer_id UUID
)
RETURNS TABLE (
    id UUID,
    home_id UUID,
    home_name TEXT,
    home_address TEXT,
    home_pincode TEXT,
    title TEXT,
    description TEXT,
    type TEXT,
    required_skills TEXT[],
    required_languages TEXT[],
    event_date DATE,
    start_time TIME,
    end_time TIME,
    slots_total INT,
    slots_filled INT,
    status TEXT,
    match_score NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT 
        o.id,
        o.home_id,
        h.name AS home_name,
        h.address AS home_address,
        h.pincode AS home_pincode,
        o.title,
        o.description,
        o.type,
        o.required_skills,
        o.required_languages,
        o.event_date,
        o.start_time,
        o.end_time,
        o.slots_total,
        o.slots_filled,
        o.status,
        public.calculate_match_score(p_volunteer_id, o.id) AS match_score
    FROM public.opportunities o
    JOIN public.homes h ON h.id = o.home_id
    WHERE (h.is_verified = TRUE OR h.coordinator_id = (SELECT auth.uid()))
      AND o.event_date >= CURRENT_DATE
    ORDER BY match_score DESC, o.event_date ASC;
$$;
