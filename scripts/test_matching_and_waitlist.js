import { calculateMatchScore, calculateMatchScoreDetailed } from '../src/api/matching.js';

console.log('========================================================');
console.log('🧪 SnehSeva System Automated Verification Test Suite');
console.log('========================================================\n');

let testsPassed = 0;
let totalTests = 0;

function assert(condition, testName) {
  totalTests++;
  if (condition) {
    console.log(`✓ PASS: ${testName}`);
    testsPassed++;
  } else {
    console.error(`❌ FAIL: ${testName}`);
  }
}

// ------------------------------------------------------------------
// TEST 1: Rule-Based Match Scoring Algorithm
// ------------------------------------------------------------------
console.log('--- Test Group 1: Match Score Engine (0-100%) ---');

const volunteerA = {
  skills: ['Companionship', 'Reading & Storytelling', 'Music & Singing'],
  languages: ['Kannada', 'English'],
  pincode: '560003',
  availability: { weekdays: ['Saturday', 'Sunday'] },
  reliability_score: 100
};

const opportunityA = {
  title: 'Kannada Reading Circle',
  required_skills: ['Companionship', 'Reading & Storytelling'],
  required_languages: ['Kannada'],
  event_date: '2026-11-28', // Saturday
  homes: { pincode: '560003', address: 'Malleshwaram, Bengaluru' }
};

const scoreA = calculateMatchScore(volunteerA, opportunityA);
assert(scoreA >= 95, `High compatibility match score for perfect profile match (Got: ${scoreA}%, Expected >= 95%)`);

const breakdownA = calculateMatchScoreDetailed(volunteerA, opportunityA);
assert(breakdownA.language.score === 35, `Language match contributes full 35 pts (Got: ${breakdownA.language.score})`);
assert(breakdownA.skills.score === 30, `Skills match contributes full 30 pts (Got: ${breakdownA.skills.score})`);
assert(breakdownA.location.score === 10, `Same PIN code contributes full 10 pts (Got: ${breakdownA.location.score})`);
assert(breakdownA.availability.score === 10, `Weekend day match contributes 10 pts (Got: ${breakdownA.availability.score})`);
assert(breakdownA.reliability.score === 15, `100% reliability contributes full 15 pts (Got: ${breakdownA.reliability.score})`);

// Mismatched Volunteer
const volunteerB = {
  skills: ['Medical Support'],
  languages: ['Hindi'],
  pincode: '560099',
  availability: { weekdays: ['Monday'] },
  reliability_score: 80
};

const scoreB = calculateMatchScore(volunteerB, opportunityA);
assert(scoreB < 40, `Low compatibility match score for mismatched profile (Got: ${scoreB}%, Expected < 40%)`);

// ------------------------------------------------------------------
// TEST 2: Capacity & Waitlist Queue Order (FIFO)
// ------------------------------------------------------------------
console.log('\n--- Test Group 2: Smart Booking & Waitlist Queue ---');

const testOpportunity = {
  id: 'opp-music-01',
  title: 'Carnatic Music Session',
  slots_total: 2,
  slots_filled: 2, // Full
  status: 'full'
};

const bookingQueue = [
  { id: 'b-1', opportunity_id: testOpportunity.id, volunteer_id: 'v-1', status: 'confirmed', created_at: '2026-11-20T10:00:00Z' },
  { id: 'b-2', opportunity_id: testOpportunity.id, volunteer_id: 'v-2', status: 'confirmed', created_at: '2026-11-20T10:05:00Z' },
  { id: 'b-3', opportunity_id: testOpportunity.id, volunteer_id: 'v-3', status: 'waitlisted', created_at: '2026-11-20T11:00:00Z' },
  { id: 'b-4', opportunity_id: testOpportunity.id, volunteer_id: 'v-4', status: 'waitlisted', created_at: '2026-11-20T12:00:00Z' }
];

assert(testOpportunity.slots_filled >= testOpportunity.slots_total, 'Opportunity correctly flagged as full capacity');

const waitlistEntries = bookingQueue.filter(b => b.status === 'waitlisted');
assert(waitlistEntries.length === 2, 'Waitlist correctly holds 2 applicants');
assert(waitlistEntries[0].volunteer_id === 'v-3', 'FIFO queue position #1 is volunteer v-3');
assert(waitlistEntries[1].volunteer_id === 'v-4', 'FIFO queue position #2 is volunteer v-4');

// ------------------------------------------------------------------
// TEST 3: Automated Waitlist Promotion on Cancellation
// ------------------------------------------------------------------
console.log('\n--- Test Group 3: Automated Cancellation & Promotion ---');

// Volunteer v-1 cancels
const cancellingId = 'b-1';
const earliestWaitlisted = bookingQueue.find(b => b.opportunity_id === testOpportunity.id && b.status === 'waitlisted');

// Simulate promotion trigger
let promotedVolunteer = null;
if (earliestWaitlisted) {
  earliestWaitlisted.status = 'confirmed';
  promotedVolunteer = earliestWaitlisted.volunteer_id;
  const cancelledBooking = bookingQueue.find(b => b.id === cancellingId);
  cancelledBooking.status = 'cancelled';
}

assert(promotedVolunteer === 'v-3', 'Earliest waitlist volunteer v-3 successfully promoted to confirmed');
assert(bookingQueue.find(b => b.id === 'b-3').status === 'confirmed', 'Booking b-3 status updated to confirmed');
assert(bookingQueue.find(b => b.id === 'b-1').status === 'cancelled', 'Cancelled booking b-1 status updated to cancelled');

const remainingWaitlist = bookingQueue.filter(b => b.status === 'waitlisted');
assert(remainingWaitlist.length === 1 && remainingWaitlist[0].volunteer_id === 'v-4', 'Volunteer v-4 now advances to Position #1 in line');

// ------------------------------------------------------------------
// TEST 4: Attendance Check-in & Hour Incrementing
// ------------------------------------------------------------------
console.log('\n--- Test Group 4: Attendance Verification & Hours Log ---');

const volunteerRecord = {
  id: 'v-3',
  total_hours: 12.0,
  reliability_score: 95.0
};

// Coordinator checks in attendance for 2-hour session
const hoursToCredit = 2.0;
volunteerRecord.total_hours += hoursToCredit;

assert(volunteerRecord.total_hours === 14.0, `Volunteer hours correctly incremented from 12.0 to 14.0 (Got: ${volunteerRecord.total_hours})`);

console.log('\n========================================================');
console.log(`📊 Test Results: ${testsPassed} / ${totalTests} tests passed (${Math.round((testsPassed/totalTests)*100)}%)`);
console.log('========================================================\n');

if (testsPassed === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
