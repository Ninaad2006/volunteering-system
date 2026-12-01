import React from 'react';
import { X, Sparkles, Check, AlertCircle, MapPin, Calendar, Award, Languages, Wrench } from 'lucide-react';
import { calculateMatchScoreDetailed, getMatchBadgeColor } from '../api/matching';

export default function MatchExplainerModal({ volunteer, opportunity, onClose }) {
  if (!opportunity) return null;

  const breakdown = calculateMatchScoreDetailed(volunteer, opportunity);
  const badgeStyle = getMatchBadgeColor(breakdown.totalScore);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-stone-100 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-warmth-100 text-warmth-800 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-warmth-600" />
              Compatibility Algorithm Explainer
            </div>
            <h3 className="text-lg font-bold text-stone-900">{opportunity.title}</h3>
            <p className="text-xs text-stone-500">{opportunity.homes?.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Score Banner */}
        <div className={`p-4 rounded-2xl border flex items-center justify-between ${badgeStyle.bg}`}>
          <div>
            <div className="text-2xl font-black">{breakdown.totalScore}% Match</div>
            <div className="text-xs font-semibold opacity-90">{badgeStyle.label} for your profile</div>
          </div>
          <div className="text-right text-[11px] font-medium opacity-80">
            Weighted across 4 objective<br />compatibility dimensions
          </div>
        </div>

        {/* Breakdown Dimensions */}
        <div className="space-y-4 text-xs">
          {/* Dimension 1: Languages (35%) */}
          <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/70 space-y-2">
            <div className="flex items-center justify-between font-bold text-stone-800">
              <span className="flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-warmth-600" />
                1. Language Resonance (35% Weight)
              </span>
              <span className="text-warmth-700 font-extrabold">{breakdown.language.score} / 35 pts</span>
            </div>

            <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-warmth-600 h-full rounded-full transition-all"
                style={{ width: `${(breakdown.language.score / 35) * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {breakdown.language.matched.map(lang => (
                <span key={lang} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                  <Check className="w-3 h-3" /> {lang} (Matched)
                </span>
              ))}
              {breakdown.language.missing.map(lang => (
                <span key={lang} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-200 text-stone-600 text-[11px]">
                  {lang} (Not in your profile)
                </span>
              ))}
            </div>
          </div>

          {/* Dimension 2: Skills (30%) */}
          <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/70 space-y-2">
            <div className="flex items-center justify-between font-bold text-stone-800">
              <span className="flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-warmth-600" />
                2. Activity Skills Alignment (30% Weight)
              </span>
              <span className="text-warmth-700 font-extrabold">{breakdown.skills.score} / 30 pts</span>
            </div>

            <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-warmth-600 h-full rounded-full transition-all"
                style={{ width: `${(breakdown.skills.score / 30) * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {breakdown.skills.matched.map(skill => (
                <span key={skill} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                  <Check className="w-3 h-3" /> {skill}
                </span>
              ))}
              {breakdown.skills.missing.map(skill => (
                <span key={skill} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-200 text-stone-600 text-[11px]">
                  {skill} (Recommended)
                </span>
              ))}
            </div>
          </div>

          {/* Dimension 3: Location & Availability (20%) */}
          <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/70 space-y-2">
            <div className="flex items-center justify-between font-bold text-stone-800">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-warmth-600" />
                3. Proximity & Day Availability (20% Weight)
              </span>
              <span className="text-warmth-700 font-extrabold">
                {breakdown.location.score + breakdown.availability.score} / 20 pts
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
              <div className="p-2 bg-white rounded-xl border border-stone-200">
                <div className="font-semibold text-stone-700 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-warmth-600" /> Location ({breakdown.location.score}/10)
                </div>
                <div className="text-stone-500 mt-0.5">{breakdown.location.details}</div>
              </div>
              <div className="p-2 bg-white rounded-xl border border-stone-200">
                <div className="font-semibold text-stone-700 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-warmth-600" /> Availability ({breakdown.availability.score}/10)
                </div>
                <div className="text-stone-500 mt-0.5">{breakdown.availability.details}</div>
              </div>
            </div>
          </div>

          {/* Dimension 4: Reliability Score (15%) */}
          <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/70 space-y-2">
            <div className="flex items-center justify-between font-bold text-stone-800">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-warmth-600" />
                4. Reliability & Punctuality Track Record (15% Weight)
              </span>
              <span className="text-warmth-700 font-extrabold">{breakdown.reliability.score} / 15 pts</span>
            </div>
            <p className="text-[11px] text-stone-500">
              Derived from verified attendances without no-shows ({breakdown.reliability.details}).
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-stone-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
