/**
 * Compatibility Match Score Algorithm (0 - 100%)
 * 
 * Rules:
 * 1. Matching Languages: 35%
 * 2. Matching Skills: 30%
 * 3. Location (pincode/area) & Weekly Availability: 20%
 * 4. Volunteer Reliability Score: 15%
 */

export function calculateMatchScoreDetailed(volunteer, opportunity) {
  if (!volunteer || !opportunity) {
    return {
      totalScore: 0,
      language: { score: 0, max: 35, matched: [], missing: [], label: 'Languages' },
      skills: { score: 0, max: 30, matched: [], missing: [], label: 'Skills' },
      location: { score: 0, max: 10, label: 'Location Proximity', details: 'Unknown location' },
      availability: { score: 0, max: 10, label: 'Schedule Match', details: 'No day specified' },
      reliability: { score: 15, max: 15, label: 'Reliability Track Record', details: '100% Score' }
    };
  }

  // 1. Language Match (35%)
  let languageScore = 0;
  const reqLanguages = opportunity.required_languages || [];
  const volLanguages = volunteer.languages || [];
  const matchedLanguages = [];
  const missingLanguages = [];

  if (reqLanguages.length === 0) {
    languageScore = 35;
  } else {
    reqLanguages.forEach(lang => {
      const isMatch = volLanguages.some(vl => vl.toLowerCase().trim() === lang.toLowerCase().trim());
      if (isMatch) {
        matchedLanguages.push(lang);
      } else {
        missingLanguages.push(lang);
      }
    });
    const langRatio = matchedLanguages.length / reqLanguages.length;
    languageScore = Math.min(35, Math.round(langRatio * 35));
  }

  // 2. Skill Match (30%)
  let skillScore = 0;
  const reqSkills = opportunity.required_skills || [];
  const volSkills = volunteer.skills || [];
  const matchedSkills = [];
  const missingSkills = [];

  if (reqSkills.length === 0) {
    skillScore = 30;
  } else {
    reqSkills.forEach(skill => {
      const isMatch = volSkills.some(vs => vs.toLowerCase().trim() === skill.toLowerCase().trim());
      if (isMatch) {
        matchedSkills.push(skill);
      } else {
        missingSkills.push(skill);
      }
    });
    const skillRatio = matchedSkills.length / reqSkills.length;
    skillScore = Math.min(30, Math.round(skillRatio * 30));
  }

  // 3. Location (10%) & Availability (10%)
  let locationScore = 0;
  let locationDetails = '';
  const volPincode = (volunteer.pincode || '').trim();
  const homePincode = (opportunity.home_pincode || opportunity.homes?.pincode || '').trim();

  if (volPincode && homePincode && volPincode === homePincode) {
    locationScore = 10;
    locationDetails = `Same PIN (${volPincode}) - Neighborhood Match`;
  } else if (volPincode && homePincode && volPincode.slice(0, 4) === homePincode.slice(0, 4)) {
    locationScore = 7;
    locationDetails = `Nearby Postal Zone (${homePincode})`;
  } else {
    locationScore = 5;
    locationDetails = 'Bengaluru Metropolitan Area';
  }

  let availabilityScore = 0;
  let availabilityDetails = '';
  if (opportunity.event_date) {
    const eventDay = new Date(opportunity.event_date).toLocaleDateString('en-US', { weekday: 'long' });
    const volWeekdays = volunteer.availability?.weekdays || [];
    if (volWeekdays.includes(eventDay)) {
      availabilityScore = 10;
      availabilityDetails = `${eventDay}s fit your weekly schedule`;
    } else {
      availabilityScore = 3;
      availabilityDetails = `${eventDay} (outside regular preferences)`;
    }
  } else {
    availabilityScore = 5;
    availabilityDetails = 'Flexible Date';
  }

  // 4. Reliability Score (15%)
  const reliability = typeof volunteer.reliability_score === 'number' ? volunteer.reliability_score : 100;
  const reliabilityScore = Math.min(15, Math.round((reliability / 100) * 15));
  const reliabilityDetails = `${reliability}% Show-up Record`;

  const totalScore = Math.min(100, Math.max(0, languageScore + skillScore + locationScore + availabilityScore + reliabilityScore));

  return {
    totalScore,
    language: {
      score: languageScore,
      max: 35,
      matched: matchedLanguages,
      missing: missingLanguages,
      label: 'Languages'
    },
    skills: {
      score: skillScore,
      max: 30,
      matched: matchedSkills,
      missing: missingSkills,
      label: 'Skills'
    },
    location: {
      score: locationScore,
      max: 10,
      label: 'Location Proximity',
      details: locationDetails
    },
    availability: {
      score: availabilityScore,
      max: 10,
      label: 'Schedule Match',
      details: availabilityDetails
    },
    reliability: {
      score: reliabilityScore,
      max: 15,
      label: 'Reliability',
      details: reliabilityDetails
    }
  };
}

export function calculateMatchScore(volunteer, opportunity) {
  const detailed = calculateMatchScoreDetailed(volunteer, opportunity);
  return detailed.totalScore;
}

export function getMatchBadgeColor(score) {
  if (score >= 80) {
    return {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      pill: 'bg-emerald-600 text-white',
      accent: 'emerald',
      label: 'High Compatibility'
    };
  }
  if (score >= 60) {
    return {
      bg: 'bg-amber-50 text-amber-800 border-amber-300',
      pill: 'bg-amber-600 text-white',
      accent: 'amber',
      label: 'Good Compatibility'
    };
  }
  return {
    bg: 'bg-stone-100 text-stone-700 border-stone-200',
    pill: 'bg-stone-500 text-white',
    accent: 'stone',
    label: 'Moderate Compatibility'
  };
}
