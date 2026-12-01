// Initial dataset for local demo, mock testing, and seed data
// Last updated: 2026-11 — expanded with 9 homes, 10+ volunteers, 12 events

export const INITIAL_PROFILES = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    role: 'admin',
    full_name: 'Eldercare Admin',
    email: 'admin@snehseva.org',
    password: 'Admin@12345',
    phone: '+91 98450 11223',
    location: 'MG Road, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    role: 'coordinator',
    full_name: 'Smt. Rajeshwari Rao',
    email: 'coordinator@karuna.org',
    password: 'Coord@12345',
    phone: '+91 98451 22334',
    location: 'Malleshwaram, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000003',
    role: 'coordinator',
    full_name: 'Dr. Suresh Kumar',
    email: 'suresh@aananda-nilaya.org',
    password: 'Coord@12345',
    phone: '+91 98452 33445',
    location: 'Jayanagar, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000004',
    role: 'coordinator',
    full_name: 'Meenakshi Hegde',
    email: 'meenakshi@sneha-care.in',
    password: 'Coord@12345',
    phone: '+91 98453 44556',
    location: 'Indiranagar, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000009',
    role: 'coordinator',
    full_name: 'Ramesh Shenoy',
    email: 'ramesh@vatsalya-care.org',
    password: 'Coord@12345',
    phone: '+91 98454 55667',
    location: 'Whitefield, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000010',
    role: 'coordinator',
    full_name: 'Padmavathi Iyer',
    email: 'padma@shantinivas.org',
    password: 'Coord@12345',
    phone: '+91 98455 66778',
    location: 'Rajajinagar, Bengaluru',
    is_approved: true
  },
  // Volunteers
  {
    id: '00000000-0000-0000-0000-000000000005',
    role: 'volunteer',
    full_name: 'Ananya Bhat',
    email: 'volunteer@gmail.com',
    password: 'Vol@12345',
    phone: '+91 97401 55667',
    location: 'Malleshwaram, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000006',
    role: 'volunteer',
    full_name: 'Rohan Sharma',
    email: 'rohan.sharma@yahoo.co.in',
    password: 'Vol@12345',
    phone: '+91 98802 66778',
    location: 'Jayanagar, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000007',
    role: 'volunteer',
    full_name: 'Kavya Narayanan',
    email: 'kavya.n@outlook.com',
    password: 'Vol@12345',
    phone: '+91 99003 77889',
    location: 'Indiranagar, Bengaluru',
    is_approved: false // Pending approval for Admin Demo
  },
  {
    id: '00000000-0000-0000-0000-000000000008',
    role: 'volunteer',
    full_name: 'Vinay Prasad',
    email: 'vinay.prasad@gmail.com',
    password: 'Vol@12345',
    phone: '+91 96114 88990',
    location: 'Rajajinagar, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000011',
    role: 'volunteer',
    full_name: 'Priya Deshmukh',
    email: 'priya.deshmukh@gmail.com',
    password: 'Vol@12345',
    phone: '+91 98457 11234',
    location: 'Whitefield, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000012',
    role: 'volunteer',
    full_name: 'Karthik Ramanathan',
    email: 'karthik.r@gmail.com',
    password: 'Vol@12345',
    phone: '+91 98458 22345',
    location: 'Koramangala, Bengaluru',
    is_approved: false // Pending approval
  },
  {
    id: '00000000-0000-0000-0000-000000000013',
    role: 'volunteer',
    full_name: 'Deepa Subramaniam',
    email: 'deepa.sub@gmail.com',
    password: 'Vol@12345',
    phone: '+91 98459 33456',
    location: 'Basavanagudi, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000014',
    role: 'volunteer',
    full_name: 'Arjun Nair',
    email: 'arjun.nair@gmail.com',
    password: 'Vol@12345',
    phone: '+91 98460 44567',
    location: 'Yelahanka, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000015',
    role: 'coordinator',
    full_name: 'Sudha Murthy',
    email: 'sudha@ashraya-blr.org',
    password: 'Coord@12345',
    phone: '+91 98461 55678',
    location: 'Koramangala, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000016',
    role: 'coordinator',
    full_name: 'Venkataraman Pillai',
    email: 'venkat@samagra-care.org',
    password: 'Coord@12345',
    phone: '+91 98462 66789',
    location: 'Basavanagudi, Bengaluru',
    is_approved: true
  },
  {
    id: '00000000-0000-0000-0000-000000000017',
    role: 'coordinator',
    full_name: 'Leela Krishnaswamy',
    email: 'leela@nanmane-care.org',
    password: 'Coord@12345',
    phone: '+91 98463 77890',
    location: 'Yelahanka, Bengaluru',
    is_approved: true
  }
];

export const INITIAL_VOLUNTEER_DETAILS = {
  '00000000-0000-0000-0000-000000000005': {
    user_id: '00000000-0000-0000-0000-000000000005',
    skills: ['Companionship', 'Music & Singing', 'Reading & Storytelling', 'Daily Chores'],
    languages: ['Kannada', 'English'],
    availability: { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning', 'Evening'] },
    pincode: '560003',
    reliability_score: 98.5,
    total_hours: 18.5
  },
  '00000000-0000-0000-0000-000000000006': {
    user_id: '00000000-0000-0000-0000-000000000006',
    skills: ['Medical Support', 'Daily Chores', 'Digital Literacy', 'Companionship'],
    languages: ['Hindi', 'English', 'Kannada'],
    availability: { weekdays: ['Sunday'], time_slots: ['Afternoon', 'Evening'] },
    pincode: '560041',
    reliability_score: 95.0,
    total_hours: 14.0
  },
  '00000000-0000-0000-0000-000000000007': {
    user_id: '00000000-0000-0000-0000-000000000007',
    skills: ['Art & Craft', 'Companionship', 'Reading & Storytelling'],
    languages: ['Kannada', 'Tamil', 'English'],
    availability: { weekdays: ['Friday', 'Saturday'], time_slots: ['Morning'] },
    pincode: '560038',
    reliability_score: 100.0,
    total_hours: 0.0
  },
  '00000000-0000-0000-0000-000000000008': {
    user_id: '00000000-0000-0000-0000-000000000008',
    skills: ['Music & Singing', 'Yoga & Gentle Exercise', 'Companionship'],
    languages: ['Kannada', 'Telugu', 'English'],
    availability: { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning'] },
    pincode: '560010',
    reliability_score: 92.0,
    total_hours: 10.0
  },
  '00000000-0000-0000-0000-000000000011': {
    user_id: '00000000-0000-0000-0000-000000000011',
    skills: ['Yoga & Gentle Exercise', 'Digital Literacy', 'Companionship'],
    languages: ['English', 'Hindi', 'Marathi'],
    availability: { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning'] },
    pincode: '560066',
    reliability_score: 96.0,
    total_hours: 8.0
  },
  '00000000-0000-0000-0000-000000000012': {
    user_id: '00000000-0000-0000-0000-000000000012',
    skills: ['Reading & Storytelling', 'Art & Craft', 'Daily Chores'],
    languages: ['Tamil', 'English', 'Kannada'],
    availability: { weekdays: ['Sunday'], time_slots: ['Afternoon'] },
    pincode: '560034',
    reliability_score: 100.0,
    total_hours: 0.0
  },
  '00000000-0000-0000-0000-000000000013': {
    user_id: '00000000-0000-0000-0000-000000000013',
    skills: ['Music & Singing', 'Companionship', 'Medical Support'],
    languages: ['Kannada', 'Tamil', 'Telugu', 'English'],
    availability: { weekdays: ['Saturday', 'Sunday'], time_slots: ['Morning', 'Afternoon'] },
    pincode: '560004',
    reliability_score: 100.0,
    total_hours: 6.0
  },
  '00000000-0000-0000-0000-000000000014': {
    user_id: '00000000-0000-0000-0000-000000000014',
    skills: ['Yoga & Gentle Exercise', 'Digital Literacy', 'Companionship', 'Daily Chores'],
    languages: ['Malayalam', 'English', 'Hindi', 'Kannada'],
    availability: { weekdays: ['Saturday', 'Sunday', 'Friday'], time_slots: ['Morning'] },
    pincode: '560064',
    reliability_score: 97.0,
    total_hours: 12.0
  }
};

export const INITIAL_HOMES = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    coordinator_id: '00000000-0000-0000-0000-000000000002',
    name: 'Karuna Senior Living & Care Home',
    address: '15th Cross, Sampige Road, Malleshwaram',
    pincode: '560003',
    contact_phone: '+91 80 2334 5678',
    contact_email: 'info@karuna-home.org',
    capacity: 45,
    description: 'A peaceful residence dedicated to geriatric care, community living, and holistic wellness for elderly residents.',
    is_verified: true
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    coordinator_id: '00000000-0000-0000-0000-000000000003',
    name: 'Aananda Nilaya Old Age Residence',
    address: '32, 9th Main, 4th Block, Jayanagar',
    pincode: '560041',
    contact_phone: '+91 80 2663 8901',
    contact_email: 'care@aananda-nilaya.org',
    capacity: 60,
    description: 'Home to 55 seniors fostering daily recreational activities, spiritual bhajan sessions, and supportive medical assistance.',
    is_verified: true
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    coordinator_id: '00000000-0000-0000-0000-000000000004',
    name: 'Sneha Elder Care Sanctuary',
    address: '74, 100 Feet Road, HAL 2nd Stage, Indiranagar',
    pincode: '560038',
    contact_phone: '+91 80 2521 9988',
    contact_email: 'contact@sneha-care.in',
    capacity: 35,
    description: 'Newly established old-age care initiative seeking community volunteer support for daily social engagement.',
    is_verified: false // Pending verification for Admin demo
  },
  {
    id: '44444444-4444-4444-4444-444444444440',
    coordinator_id: '00000000-0000-0000-0000-000000000009',
    name: 'Vatsalya Senior Care Retreat',
    address: '88, ECC Road, Whitefield',
    pincode: '560066',
    contact_phone: '+91 80 2845 7711',
    contact_email: 'care@vatsalya-care.org',
    capacity: 50,
    description: 'Spacious elder care facility with serene gardens, regular yoga sessions, and active community interaction.',
    is_verified: true
  },
  {
    id: '55555555-5555-5555-5555-555555555550',
    coordinator_id: '00000000-0000-0000-0000-000000000010',
    name: 'Shanti Nivas Elder Haven',
    address: '14, 2nd Block, Rajajinagar',
    pincode: '560010',
    contact_phone: '+91 80 2315 4422',
    contact_email: 'info@shantinivas.org',
    capacity: 40,
    description: 'Specialized geriatric sanctuary emphasizing cultural engagement, festival celebrations, and personalized care.',
    is_verified: true
  },
  {
    id: '66666666-6666-6666-6666-666666666660',
    coordinator_id: '00000000-0000-0000-0000-000000000015',
    name: 'Ashraya Old Age Foundation',
    address: '42, 5th Block, Koramangala',
    pincode: '560034',
    contact_phone: '+91 80 2553 9900',
    contact_email: 'contact@ashraya-blr.org',
    capacity: 30,
    description: 'Cozy community home for elderly seniors requiring companion volunteers for afternoon tea and reading.',
    is_verified: false // Pending verification for Admin demo
  },
  {
    id: '77777777-7777-7777-7777-777777777770',
    coordinator_id: '00000000-0000-0000-0000-000000000016',
    name: 'Samagra Samraksha Nilaya',
    address: '7, Shankar Mutt Road, Basavanagudi',
    pincode: '560004',
    contact_phone: '+91 80 2660 1234',
    contact_email: 'care@samagra-care.org',
    capacity: 55,
    description: 'Non-profit old-age home specializing in Carnatic music therapy, yoga classes, and elder storytelling circles.',
    is_verified: true
  },
  {
    id: '88888888-8888-8888-8888-888888888880',
    coordinator_id: '00000000-0000-0000-0000-000000000017',
    name: 'Nan Mane Senior Wellness Centre',
    address: '10, Attur Layout, Yelahanka New Town',
    pincode: '560064',
    contact_phone: '+91 80 2856 7788',
    contact_email: 'info@nanmane-care.org',
    capacity: 45,
    description: 'Modern wellness centre for seniors in North Bengaluru offering digital literacy, gentle fitness, and social engagement programs.',
    is_verified: false // Pending verification
  }
];

export const INITIAL_OPPORTUNITIES = [
  {
    id: '44444444-4444-4444-4444-444444444441',
    home_id: '11111111-1111-1111-1111-111111111111',
    title: 'Kannada Newspaper & Story Reading Circle',
    description: 'Spend a warm morning reading Prajavani newspapers and short stories in Kannada for residents with low vision.',
    type: 'recurring',
    required_skills: ['Companionship', 'Reading & Storytelling'],
    required_languages: ['Kannada'],
    event_date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    start_time: '09:30',
    end_time: '11:30',
    slots_total: 2,
    slots_filled: 2,
    status: 'full', // Full with active waitlist
    homes: {
      name: 'Karuna Senior Living & Care Home',
      address: '15th Cross, Sampige Road, Malleshwaram',
      pincode: '560003'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444442',
    home_id: '22222222-2222-2222-2222-222222222222',
    title: 'Bhakti & Classical Carnatic Music Session',
    description: 'Bring musical instruments or sing traditional devotional songs with our residents during Sunday evening tea.',
    type: 'one-off',
    required_skills: ['Music & Singing', 'Companionship'],
    required_languages: ['Kannada', 'English'],
    event_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    start_time: '16:30',
    end_time: '18:30',
    slots_total: 2,
    slots_filled: 2,
    status: 'full', // Full with active waitlist
    homes: {
      name: 'Aananda Nilaya Old Age Residence',
      address: '32, 9th Main, 4th Block, Jayanagar',
      pincode: '560041'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444443',
    home_id: '11111111-1111-1111-1111-111111111111',
    title: 'Smartphone & Digital Video Calling Workshop',
    description: 'Help elderly grandmothers and grandfathers make WhatsApp video calls to their children and browse family photos.',
    type: 'support_task',
    required_skills: ['Digital Literacy', 'Companionship'],
    required_languages: ['English', 'Kannada', 'Hindi'],
    event_date: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
    start_time: '10:00',
    end_time: '12:00',
    slots_total: 4,
    slots_filled: 1,
    status: 'open',
    homes: {
      name: 'Karuna Senior Living & Care Home',
      address: '15th Cross, Sampige Road, Malleshwaram',
      pincode: '560003'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    home_id: '22222222-2222-2222-2222-222222222222',
    title: 'Gentle Evening Lawn Walk & Memory Sharing',
    description: 'Assist seniors on gentle garden strolls and listen to their inspiring stories from early Bengaluru.',
    type: 'recurring',
    required_skills: ['Companionship', 'Daily Chores'],
    required_languages: ['Kannada', 'English'],
    event_date: new Date(Date.now() + 6 * 86400000).toISOString().split('T')[0],
    start_time: '17:00',
    end_time: '18:30',
    slots_total: 5,
    slots_filled: 0,
    status: 'open',
    homes: {
      name: 'Aananda Nilaya Old Age Residence',
      address: '32, 9th Main, 4th Block, Jayanagar',
      pincode: '560041'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444445',
    home_id: '44444444-4444-4444-4444-444444444440',
    title: 'Chair Yoga & Gentle Breathing Session',
    description: 'Lead seniors in relaxing, low-impact chair stretches, pranayama breathing, and gentle mindfulness exercises.',
    type: 'recurring',
    required_skills: ['Yoga & Gentle Exercise', 'Companionship'],
    required_languages: ['English', 'Hindi', 'Kannada'],
    event_date: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
    start_time: '08:30',
    end_time: '10:00',
    slots_total: 3,
    slots_filled: 1,
    status: 'open',
    homes: {
      name: 'Vatsalya Senior Care Retreat',
      address: '88, ECC Road, Whitefield',
      pincode: '560066'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444446',
    home_id: '55555555-5555-5555-5555-555555555550',
    title: 'Diwali & Festive Handicrafts Making Circle',
    description: 'Help residents paint earthen diyas, string fragrant marigold garlands, and make colorful rangoli decorations.',
    type: 'one-off',
    required_skills: ['Art & Craft', 'Companionship'],
    required_languages: ['Kannada', 'Tamil', 'English'],
    event_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    start_time: '15:00',
    end_time: '17:30',
    slots_total: 4,
    slots_filled: 2,
    status: 'open',
    homes: {
      name: 'Shanti Nivas Elder Haven',
      address: '14, 2nd Block, Rajajinagar',
      pincode: '560010'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444447',
    home_id: '44444444-4444-4444-4444-444444444440',
    title: 'Herbal Gardening & Balcony Plant Care',
    description: 'Tend to tulsi, mint, and flowering pots alongside elderly residents who love gardening.',
    type: 'recurring',
    required_skills: ['Daily Chores', 'Companionship'],
    required_languages: ['English', 'Hindi'],
    event_date: new Date(Date.now() + 8 * 86400000).toISOString().split('T')[0],
    start_time: '16:00',
    end_time: '17:30',
    slots_total: 3,
    slots_filled: 0,
    status: 'open',
    homes: {
      name: 'Vatsalya Senior Care Retreat',
      address: '88, ECC Road, Whitefield',
      pincode: '560066'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444448',
    home_id: '11111111-1111-1111-1111-111111111111',
    title: 'Sunday Board Games & Antakshari Circle',
    description: 'Play carrom, chess, and chowka bhara board games and sing retro Kannada/Hindi film songs with grandmothers and grandfathers.',
    type: 'one-off',
    required_skills: ['Companionship', 'Music & Singing'],
    required_languages: ['Kannada', 'Hindi'],
    event_date: new Date(Date.now() + 9 * 86400000).toISOString().split('T')[0],
    start_time: '16:00',
    end_time: '18:00',
    slots_total: 4,
    slots_filled: 1,
    status: 'open',
    homes: {
      name: 'Karuna Senior Living & Care Home',
      address: '15th Cross, Sampige Road, Malleshwaram',
      pincode: '560003'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444449',
    home_id: '77777777-7777-7777-7777-777777777770',
    title: 'Carnatic Music Appreciation & Raga Exploration',
    description: 'Join seniors at Samagra Samraksha Nilaya for a soulful morning of Carnatic music. Demonstrate ragas or simply accompany residents through familiar compositions.',
    type: 'recurring',
    required_skills: ['Music & Singing', 'Companionship'],
    required_languages: ['Kannada', 'Tamil', 'Telugu'],
    event_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    start_time: '10:00',
    end_time: '12:00',
    slots_total: 3,
    slots_filled: 1,
    status: 'open',
    homes: {
      name: 'Samagra Samraksha Nilaya',
      address: '7, Shankar Mutt Road, Basavanagudi',
      pincode: '560004'
    }
  },
  {
    id: '44444444-4444-4444-4444-44444444444a',
    home_id: '77777777-7777-7777-7777-777777777770',
    title: 'Afternoon Snack Prep & Kitchen Companionship',
    description: 'Assist kitchen volunteers in preparing light evening snacks like chakli and kodubale alongside residents who enjoy cooking memories.',
    type: 'support_task',
    required_skills: ['Daily Chores', 'Companionship'],
    required_languages: ['Kannada', 'English'],
    event_date: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
    start_time: '15:00',
    end_time: '17:00',
    slots_total: 2,
    slots_filled: 0,
    status: 'open',
    homes: {
      name: 'Samagra Samraksha Nilaya',
      address: '7, Shankar Mutt Road, Basavanagudi',
      pincode: '560004'
    }
  },
  {
    id: '44444444-4444-4444-4444-44444444444b',
    home_id: '88888888-8888-8888-8888-888888888880',
    title: 'Smart Phone Basics for North Bengaluru Seniors',
    description: 'Help elders at Nan Mane Yelahanka learn to browse YouTube devotional content, set alarms, and call family via WhatsApp video.',
    type: 'support_task',
    required_skills: ['Digital Literacy', 'Companionship'],
    required_languages: ['Kannada', 'English', 'Malayalam'],
    event_date: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
    start_time: '10:30',
    end_time: '12:30',
    slots_total: 3,
    slots_filled: 0,
    status: 'open',
    homes: {
      name: 'Nan Mane Senior Wellness Centre',
      address: '10, Attur Layout, Yelahanka New Town',
      pincode: '560064'
    }
  },
  {
    id: '44444444-4444-4444-4444-44444444444c',
    home_id: '22222222-2222-2222-2222-222222222222',
    title: 'Grandparents\' Stories — Oral History Session',
    description: 'Sit with elderly residents at Aananda Nilaya and record their personal histories, folk tales, and memories of old Bengaluru for a digital storytelling archive.',
    type: 'one-off',
    required_skills: ['Reading & Storytelling', 'Companionship'],
    required_languages: ['Kannada', 'English'],
    event_date: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
    start_time: '14:00',
    end_time: '16:00',
    slots_total: 3,
    slots_filled: 0,
    status: 'open',
    homes: {
      name: 'Aananda Nilaya Old Age Residence',
      address: '32, 9th Main, 4th Block, Jayanagar',
      pincode: '560041'
    }
  },
  {
    id: '44444444-4444-4444-4444-44444444444d',
    home_id: '55555555-5555-5555-5555-555555555550',
    title: 'Gentle Morning Pranayama & Stretch',
    description: 'Lead a gentle breathing and slow stretch session on the terrace of Shanti Nivas. Suitable for seniors with limited mobility.',
    type: 'recurring',
    required_skills: ['Yoga & Gentle Exercise', 'Companionship'],
    required_languages: ['Kannada', 'Hindi', 'English'],
    event_date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    start_time: '07:30',
    end_time: '09:00',
    slots_total: 3,
    slots_filled: 1,
    status: 'open',
    homes: {
      name: 'Shanti Nivas Elder Haven',
      address: '14, 2nd Block, Rajajinagar',
      pincode: '560010'
    }
  }
];

export const INITIAL_BOOKINGS = [
  // Karuna Senior Living (Malleshwaram - Coordinator Rajeshwari)
  {
    id: '55555555-5555-5555-5555-555555555551',
    opportunity_id: '44444444-4444-4444-4444-444444444441',
    volunteer_id: '00000000-0000-0000-0000-000000000005', // Ananya Bhat
    match_score: 96.5,
    status: 'confirmed',
    hours_logged: 0,
    created_at: new Date(Date.now() - 24 * 3600000).toISOString()
  },
  {
    id: '55555555-5555-5555-5555-555555555552',
    opportunity_id: '44444444-4444-4444-4444-444444444441',
    volunteer_id: '00000000-0000-0000-0000-000000000006', // Rohan Sharma
    match_score: 84.0,
    status: 'confirmed',
    hours_logged: 0,
    created_at: new Date(Date.now() - 20 * 3600000).toISOString()
  },
  {
    id: '55555555-5555-5555-5555-555555555556',
    opportunity_id: '44444444-4444-4444-4444-444444444441',
    volunteer_id: '00000000-0000-0000-0000-000000000007', // Kavya Narayanan
    match_score: 91.0,
    status: 'waitlisted', // Waitlist Position #1
    hours_logged: 0,
    created_at: new Date(Date.now() - 10 * 3600000).toISOString()
  },
  // Aananda Nilaya (Jayanagar - Coordinator Dr. Suresh)
  {
    id: '55555555-5555-5555-5555-555555555553',
    opportunity_id: '44444444-4444-4444-4444-444444444442',
    volunteer_id: '00000000-0000-0000-0000-000000000005', // Ananya Bhat
    match_score: 94.0,
    status: 'confirmed',
    hours_logged: 0,
    created_at: new Date(Date.now() - 48 * 3600000).toISOString()
  },
  {
    id: '55555555-5555-5555-5555-555555555554',
    opportunity_id: '44444444-4444-4444-4444-444444444442',
    volunteer_id: '00000000-0000-0000-0000-000000000008', // Vinay Prasad
    match_score: 89.5,
    status: 'confirmed',
    hours_logged: 0,
    created_at: new Date(Date.now() - 40 * 3600000).toISOString()
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    opportunity_id: '44444444-4444-4444-4444-444444444442',
    volunteer_id: '00000000-0000-0000-0000-000000000006', // Rohan Sharma
    match_score: 72.0,
    status: 'waitlisted', // Waitlist Position #1
    hours_logged: 0,
    created_at: new Date(Date.now() - 12 * 3600000).toISOString()
  },
  // Shanti Nivas (Rajajinagar)
  {
    id: '55555555-5555-5555-5555-555555555557',
    opportunity_id: '44444444-4444-4444-4444-444444444446',
    volunteer_id: '00000000-0000-0000-0000-000000000008', // Vinay Prasad
    match_score: 90.0,
    status: 'confirmed',
    hours_logged: 0,
    created_at: new Date(Date.now() - 15 * 3600000).toISOString()
  },
  // Vatsalya Senior Care (Whitefield)
  {
    id: '55555555-5555-5555-5555-555555555558',
    opportunity_id: '44444444-4444-4444-4444-444444444445',
    volunteer_id: '00000000-0000-0000-0000-000000000011', // Priya Deshmukh
    match_score: 96.0,
    status: 'confirmed',
    hours_logged: 0,
    created_at: new Date(Date.now() - 8 * 3600000).toISOString()
  }
];
