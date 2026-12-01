-- ====================================================================
-- Old-Age Home Volunteer Coordination Program: Mock Seed Data (Bengaluru)
-- File: supabase/seed.sql
-- ====================================================================

-- 1. SEED PROFILES
-- NOTE: In production Supabase, profiles link to auth.users.
-- For local testing or direct SQL testing without auth signups, we insert directly into profiles.

INSERT INTO public.profiles (id, role, full_name, phone, email, location, is_approved, created_at)
VALUES
    -- Admin
    ('00000000-0000-0000-0000-000000000001', 'admin', 'Eldercare Admin', '+91 98450 11223', 'admin@eldercare.blr', 'MG Road, Bengaluru', TRUE, now() - INTERVAL '30 days'),
    -- Coordinators
    ('00000000-0000-0000-0000-000000000002', 'coordinator', 'Smt. Rajeshwari Rao', '+91 98451 22334', 'rajeshwari@karuna-home.org', 'Malleshwaram, Bengaluru', TRUE, now() - INTERVAL '20 days'),
    ('00000000-0000-0000-0000-000000000003', 'coordinator', 'Dr. Suresh Kumar', '+91 98452 33445', 'suresh@aananda-nilaya.org', 'Jayanagar, Bengaluru', TRUE, now() - INTERVAL '15 days'),
    ('00000000-0000-0000-0000-000000000004', 'coordinator', 'Meenakshi Hegde', '+91 98453 44556', 'meenakshi@sneha-care.in', 'Indiranagar, Bengaluru', TRUE, now() - INTERVAL '2 days'),
    -- Volunteers
    ('00000000-0000-0000-0000-000000000005', 'volunteer', 'Ananya Bhat', '+91 97401 55667', 'ananya.bhat@gmail.com', 'Malleshwaram, Bengaluru', TRUE, now() - INTERVAL '10 days'),
    ('00000000-0000-0000-0000-000000000006', 'volunteer', 'Rohan Sharma', '+91 98802 66778', 'rohan.sharma@yahoo.co.in', 'Jayanagar, Bengaluru', TRUE, now() - INTERVAL '8 days'),
    ('00000000-0000-0000-0000-000000000007', 'volunteer', 'Kavya Narayanan', '+91 99003 77889', 'kavya.n@outlook.com', 'Indiranagar, Bengaluru', FALSE, now() - INTERVAL '1 day'),
    ('00000000-0000-0000-0000-000000000008', 'volunteer', 'Vinay Prasad', '+91 96114 88990', 'vinay.prasad@gmail.com', 'Rajajinagar, Bengaluru', TRUE, now() - INTERVAL '5 days')
ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role,
    full_name = EXCLUDED.full_name,
    is_approved = EXCLUDED.is_approved;

-- 2. SEED VOLUNTEER DETAILS
INSERT INTO public.volunteer_details (user_id, skills, languages, availability, pincode, reliability_score, total_hours)
VALUES
    ('00000000-0000-0000-0000-000000000005', 
     ARRAY['Companionship', 'Music & Singing', 'Reading & Storytelling', 'Daily Chores'], 
     ARRAY['Kannada', 'English'], 
     '{"weekdays": ["Saturday", "Sunday"], "time_slots": ["Morning", "Evening"]}'::jsonb, 
     '560003', 98.50, 16.50),

    ('00000000-0000-0000-0000-000000000006', 
     ARRAY['Medical Support', 'Daily Chores', 'Digital Literacy', 'Companionship'], 
     ARRAY['Hindi', 'English', 'Kannada'], 
     '{"weekdays": ["Sunday"], "time_slots": ["Afternoon", "Evening"]}'::jsonb, 
     '560041', 95.00, 12.00),

    ('00000000-0000-0000-0000-000000000007', 
     ARRAY['Art & Craft', 'Companionship', 'Reading & Storytelling'], 
     ARRAY['Kannada', 'Tamil', 'English'], 
     '{"weekdays": ["Friday", "Saturday"], "time_slots": ["Morning"]}'::jsonb, 
     '560038', 100.00, 0.00),

    ('00000000-0000-0000-0000-000000000008', 
     ARRAY['Music & Singing', 'Yoga & Gentle Exercise', 'Companionship'], 
     ARRAY['Kannada', 'Telugu', 'English'], 
     '{"weekdays": ["Saturday", "Sunday"], "time_slots": ["Morning"]}'::jsonb, 
     '560010', 90.00, 8.00)
ON CONFLICT (user_id) DO UPDATE SET
    skills = EXCLUDED.skills,
    languages = EXCLUDED.languages,
    total_hours = EXCLUDED.total_hours;

-- 3. SEED HOMES
INSERT INTO public.homes (id, coordinator_id, name, address, pincode, contact_phone, contact_email, capacity, description, is_verified)
VALUES
    ('11111111-1111-1111-1111-111111111111', 
     '00000000-0000-0000-0000-000000000002', 
     'Karuna Senior Living & Care Home', 
     '15th Cross, Sampige Road, Malleshwaram', 
     '560003', 
     '+91 80 2334 5678', 
     'info@karuna-home.org', 
     45, 
     'A peaceful residence dedicated to geriatric care, community living, and holistic wellness for elderly residents.', 
     TRUE),

    ('22222222-2222-2222-2222-222222222222', 
     '00000000-0000-0000-0000-000000000003', 
     'Aananda Nilaya Old Age Residence', 
     '32, 9th Main, 4th Block, Jayanagar', 
     '560041', 
     '+91 80 2663 8901', 
     'care@aananda-nilaya.org', 
     60, 
     'Home to 55 seniors fostering daily recreational activities, spiritual bhajan sessions, and supportive medical assistance.', 
     TRUE),

    ('33333333-3333-3333-3333-333333333333', 
     '00000000-0000-0000-0000-000000000004', 
     'Sneha Elder Care Sanctuary', 
     '74, 100 Feet Road, HAL 2nd Stage, Indiranagar', 
     '560038', 
     '+91 80 2521 9988', 
     'contact@sneha-care.in', 
     35, 
     'Newly established old-age care initiative seeking community volunteer support for daily social engagement.', 
     FALSE) -- Pending verification for Admin demo
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    is_verified = EXCLUDED.is_verified;

-- 4. SEED OPPORTUNITIES
INSERT INTO public.opportunities (id, home_id, title, description, type, required_skills, required_languages, event_date, start_time, end_time, slots_total, slots_filled, status)
VALUES
    ('44444444-4444-4444-4444-444444444441', 
     '11111111-1111-1111-1111-111111111111', 
     'Kannada Newspaper & Story Reading Circle', 
     'Spend a warm morning reading Prajavani newspapers and short stories in Kannada for residents with low vision.', 
     'recurring', 
     ARRAY['Companionship', 'Reading & Storytelling'], 
     ARRAY['Kannada'], 
     CURRENT_DATE + INTERVAL '2 days', 
     '09:30:00', '11:30:00', 
     3, 2, 'open'),

    ('44444444-4444-4444-4444-444444444442', 
     '22222222-2222-2222-2222-222222222222', 
     'Bhakti & Classical Carnatic Music Session', 
     'Bring musical instruments or sing traditional devotional songs with our residents during Sunday evening tea.', 
     'one-off', 
     ARRAY['Music & Singing', 'Companionship'], 
     ARRAY['Kannada', 'English'], 
     CURRENT_DATE + INTERVAL '3 days', 
     '16:30:00', '18:30:00', 
     2, 2, 'full'), -- Fully booked to test Waitlist mechanism

    ('44444444-4444-4444-4444-444444444443', 
     '11111111-1111-1111-1111-111111111111', 
     'Smartphone & Digital Video Calling Workshop', 
     'Help elderly grandmothers and grandfathers make WhatsApp video calls to their children and browse family photos.', 
     'support_task', 
     ARRAY['Digital Literacy', 'Companionship'], 
     ARRAY['English', 'Kannada', 'Hindi'], 
     CURRENT_DATE + INTERVAL '5 days', 
     '10:00:00', '12:00:00', 
     4, 1, 'open'),

    ('44444444-4444-4444-4444-444444444444', 
     '22222222-2222-2222-2222-222222222222', 
     'Gentle Evening Lawn Walk & Memory Sharing', 
     'Assist seniors on gentle garden strolls and listen to their inspiring stories from early Bengaluru.', 
     'recurring', 
     ARRAY['Companionship', 'Daily Chores'], 
     ARRAY['Kannada', 'English'], 
     CURRENT_DATE + INTERVAL '6 days', 
     '17:00:00', '18:30:00', 
     5, 0, 'open')
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    slots_filled = EXCLUDED.slots_filled,
    status = EXCLUDED.status;

-- 5. SEED BOOKINGS
INSERT INTO public.bookings (id, opportunity_id, volunteer_id, match_score, status, hours_logged, notes)
VALUES
    -- Confirmed booking for Kannada Reading (Ananya Bhat)
    ('55555555-5555-5555-5555-555555555551', 
     '44444444-4444-4444-4444-444444444441', 
     '00000000-0000-0000-0000-000000000005', 
     96.50, 'confirmed', 0.00, 'Looking forward to reading Vachanas and short stories.'),

    -- Confirmed booking for Kannada Reading (Vinay Prasad)
    ('55555555-5555-5555-5555-555555555552', 
     '44444444-4444-4444-4444-444444444441', 
     '00000000-0000-0000-0000-000000000008', 
     88.00, 'confirmed', 0.00, 'Will arrive 15 minutes before session.'),

    -- Music Session Confirmed Bookings (Fills slots 2/2)
    ('55555555-5555-5555-5555-555555555553', 
     '44444444-4444-4444-4444-444444444442', 
     '00000000-0000-0000-0000-000000000005', 
     94.00, 'confirmed', 0.00, 'Will bring acoustic guitar and Kannada songbook.'),

    ('55555555-5555-5555-5555-555555555554', 
     '44444444-4444-4444-4444-444444444442', 
     '00000000-0000-0000-0000-000000000008', 
     89.50, 'confirmed', 0.00, 'Will assist in vocal harmonies.'),

    -- Waitlisted Booking for Music Session (Rohan Sharma) to demonstrate queue
    ('55555555-5555-5555-5555-555555555555', 
     '44444444-4444-4444-4444-444444444442', 
     '00000000-0000-0000-0000-000000000006', 
     72.00, 'waitlisted', 0.00, 'Waitlisted #1 - ready if anyone cancels.')
ON CONFLICT (id) DO UPDATE SET
    status = EXCLUDED.status,
    match_score = EXCLUDED.match_score;
