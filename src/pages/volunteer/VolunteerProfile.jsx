import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { INITIAL_OPPORTUNITIES } from '../../data/mockData';
import { calculateMatchScore } from '../../api/matching';
import { User, Languages, Wrench, Calendar, MapPin, Check, Sparkles, TrendingUp } from 'lucide-react';

const ALL_SKILLS = [
  'Companionship',
  'Music & Singing',
  'Reading & Storytelling',
  'Daily Chores',
  'Medical Support',
  'Digital Literacy',
  'Yoga & Gentle Exercise',
  'Art & Craft'
];

const ALL_LANGUAGES = ['Kannada', 'English', 'Hindi', 'Tamil', 'Telugu'];
const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function VolunteerProfile() {
  const { profile, volunteerDetails } = useAuth();

  const [skills, setSkills] = useState(volunteerDetails?.skills || ['Companionship', 'Reading & Storytelling']);
  const [languages, setLanguages] = useState(volunteerDetails?.languages || ['Kannada', 'English']);
  const [weekdays, setWeekdays] = useState(volunteerDetails?.availability?.weekdays || ['Saturday', 'Sunday']);
  const [pincode, setPincode] = useState(volunteerDetails?.pincode || '560003');
  const [saved, setSaved] = useState(false);

  // Simulated Volunteer object for live preview
  const simulatedVolunteer = useMemo(() => ({
    skills,
    languages,
    availability: { weekdays },
    pincode,
    reliability_score: volunteerDetails?.reliability_score || 100
  }), [skills, languages, weekdays, pincode, volunteerDetails]);

  // Real-time recalculation of matches across opportunities
  const simulatedScores = useMemo(() => {
    return INITIAL_OPPORTUNITIES.map(opp => ({
      id: opp.id,
      title: opp.title,
      home: opp.homes?.name,
      score: calculateMatchScore(simulatedVolunteer, opp)
    }));
  }, [simulatedVolunteer]);

  const toggleItem = (list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter(x => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Volunteer Skills & Compatibility Engine</h1>
          <p className="text-xs text-stone-500 mt-1">
            Customize your languages, skills, and weekly availability. Watch the live algorithm simulation on the right dynamically recalculate your compatibility with Bengaluru residences.
          </p>
        </div>

        {saved && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4" /> Preferences saved! All opportunity match scores have been updated.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Edit Form (2 Cols) */}
          <form onSubmit={handleSave} className="lg:col-span-2 space-y-6">
            {/* Languages Spoken (35% Match Weight) */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-stone-800 flex items-center gap-2">
                <Languages className="w-4 h-4 text-warmth-600" />
                Languages Spoken (35% Weight)
              </label>
              <p className="text-xs text-stone-500">Elderly residents deeply appreciate conversations in their mother tongue.</p>
              <div className="flex flex-wrap gap-2">
                {ALL_LANGUAGES.map(lang => {
                  const active = languages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleItem(languages, setLanguages, lang)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition border ${
                        active
                          ? 'bg-warmth-600 text-white border-warmth-600 shadow-sm'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {lang} {active && '✓'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Skills (30% Match Weight) */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-stone-800 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-warmth-600" />
                Skills & Activities (30% Weight)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {ALL_SKILLS.map(skill => {
                  const active = skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleItem(skills, setSkills, skill)}
                      className={`p-2.5 rounded-xl text-xs font-semibold text-left transition border ${
                        active
                          ? 'bg-warmth-50 border-warmth-500 text-warmth-900'
                          : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{skill}</span>
                        {active && <span className="text-warmth-600 font-bold">✓</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weekly Availability (10% Match Weight) */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-stone-800 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-warmth-600" />
                Weekly Availability (10% Weight)
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_DAYS.map(day => {
                  const active = weekdays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleItem(weekdays, setWeekdays, day)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Location & Pincode (10% Match Weight) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Area / Locality</label>
                <input
                  type="text"
                  value={profile?.location || 'Malleshwaram, Bengaluru'}
                  readOnly
                  className="w-full text-xs p-2.5 bg-stone-100 border border-stone-200 rounded-xl text-stone-600 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Postal Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={e => setPincode(e.target.value)}
                  maxLength={6}
                  className="w-full text-xs p-2.5 bg-white border border-stone-200 rounded-xl text-stone-800 focus:outline-none focus:ring-2 focus:ring-warmth-500/20"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-warmth-600 hover:bg-warmth-700 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                Save Preferences
              </button>
            </div>
          </form>

          {/* Live Simulator Sidebar (1 Col) */}
          <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200/80 space-y-4">
            <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
              <Sparkles className="w-4 h-4 text-warmth-600" />
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Live Match Simulator
              </h3>
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed">
              As you toggle preferences on the left, this panel recalculates compatibility in real time:
            </p>

            <div className="space-y-3">
              {simulatedScores.map(item => (
                <div key={item.id} className="p-3 bg-white rounded-xl border border-stone-200 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-stone-800 truncate max-w-[140px]">{item.title}</span>
                    <span className={`text-xs font-black px-2 py-0.5 rounded-full ${
                      item.score >= 80 ? 'bg-emerald-100 text-emerald-800' :
                      item.score >= 60 ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-700'
                    }`}>
                      {item.score}%
                    </span>
                  </div>
                  <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.score >= 80 ? 'bg-emerald-500' :
                        item.score >= 60 ? 'bg-amber-500' : 'bg-stone-400'
                      }`}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-stone-400 truncate">{item.home}</div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-warmth-100/60 rounded-xl border border-warmth-200 text-[11px] text-warmth-900">
              💡 <strong>Matching Tip:</strong> Knowing Kannada and being available on weekend mornings gives you maximum compatibility across Bengaluru senior homes!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
