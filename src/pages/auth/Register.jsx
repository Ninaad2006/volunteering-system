import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FormInput from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import {
  Heart,
  User,
  Home,
  ArrowRight,
  ShieldCheck,
  Mail,
  Lock,
  Phone,
  MapPin,
  Hash,
  Building2,
  Users
} from 'lucide-react';

const SKILLS_LIST = [
  'Companionship',
  'Music & Singing',
  'Reading & Storytelling',
  'Daily Chores',
  'Medical Support',
  'Digital Literacy',
  'Yoga & Gentle Exercise',
  'Art & Craft'
];

const LANGUAGES_LIST = ['Kannada', 'English', 'Hindi', 'Tamil', 'Telugu'];
const DAYS_LIST = ['Saturday', 'Sunday', 'Friday', 'Monday', 'Wednesday'];

export default function Register() {
  const { register, isLiveAuth } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('volunteer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Malleshwaram, Bengaluru');
  const [pincode, setPincode] = useState('560003');

  // Volunteer specifics
  const [skills, setSkills] = useState(['Companionship', 'Reading & Storytelling']);
  const [languages, setLanguages] = useState(['Kannada', 'English']);
  const [weekdays, setWeekdays] = useState(['Saturday', 'Sunday']);

  // Coordinator specifics
  const [homeName, setHomeName] = useState('');
  const [capacity, setCapacity] = useState(40);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isPasswordValid = password.length >= 6;
  const isNameValid = fullName.trim().length >= 2;
  const isPhoneValid = phone.trim().length >= 10;
  const isPincodeValid = /^\d{6}$/.test(pincode.trim());

  const toggleArrayItem = (list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter(x => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isPasswordValid) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (role === 'coordinator' && !homeName.trim()) {
      setError('Please enter the name of the old-age home you manage.');
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        email,
        password,
        full_name: fullName.trim(),
        role,
        phone: phone.trim(),
        location: location.trim(),
        pincode: pincode.trim(),
        skills,
        languages,
        availability: { weekdays, time_slots: ['Morning', 'Evening'] },
        homeName: homeName.trim(),
        capacity
      });

      if (res.success) {
        if (res.needsEmailConfirmation) {
          toast.info(
            `Verification email sent to ${email}! Please confirm your inbox, then sign in.`,
            6000
          );
          navigate('/login');
        } else if (role === 'volunteer') {
          toast.success(
            'Welcome to Weave Care! Your volunteer profile is created and awaiting Admin approval.',
            5000
          );
          navigate('/opportunities');
        } else {
          toast.success(
            `Coordinator account created for ${homeName}! Your residence is queued for Admin verification.`,
            5000
          );
          navigate('/coordinator');
        }
      } else {
        setError(res.error || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10">
      <div className="max-w-2xl w-full bg-white rounded-2xl border border-stone-200/80 shadow-[0_4px_24px_rgba(41,41,41,0.08)] p-7 sm:p-10 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-warmth-500 to-warmth-700 rounded-xl flex items-center justify-center text-white shadow-sm">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h1 className="text-[22px] font-bold tracking-tight text-[#292929] leading-none">
                Create Account
              </h1>
              <p className="text-xs text-[#909090] mt-1">
                Join Bengaluru's Eldercare Volunteer Network
              </p>
            </div>
          </div>

          {isLiveAuth && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-[#64C661]" />
              Supabase Auth
            </span>
          )}
        </div>

        {/* Role Picker */}
        <div className="grid grid-cols-2 gap-2.5 p-1.5 bg-stone-100 rounded-xl">
          <button
            type="button"
            onClick={() => setRole('volunteer')}
            className={`py-2.5 px-4 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 ${
              role === 'volunteer'
                ? 'bg-white text-[#292929] shadow-sm'
                : 'text-[#909090] hover:text-[#292929]'
            }`}
          >
            <User className="w-4 h-4 text-warmth-600" />
            I Want to Volunteer
          </button>
          <button
            type="button"
            onClick={() => setRole('coordinator')}
            className={`py-2.5 px-4 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 ${
              role === 'coordinator'
                ? 'bg-white text-[#292929] shadow-sm'
                : 'text-[#909090] hover:text-[#292929]'
            }`}
          >
            <Home className="w-4 h-4 text-warmth-600" />
            Old-Age Home Coordinator
          </button>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* General Contact Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Full Name"
              required
              icon={User}
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="e.g. Rahul Rao"
              isValid={isNameValid}
            />
            <FormInput
              label="WhatsApp Phone"
              required
              type="tel"
              icon={Phone}
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+91 98450 12345"
              isValid={isPhoneValid}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Email"
              required
              type="email"
              icon={Mail}
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@domain.com"
              isValid={isEmailValid}
            />
            <FormInput
              label="Password"
              required
              type="password"
              icon={Lock}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              isValid={isPasswordValid}
              helperText="At least 6 characters for secure login"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Area / Locality"
              required
              icon={MapPin}
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="e.g. Malleshwaram, Bengaluru"
              isValid={location.trim().length >= 3}
            />
            <FormInput
              label="Pincode"
              required
              icon={Hash}
              maxLength={6}
              value={pincode}
              onChange={e => setPincode(e.target.value)}
              placeholder="560003"
              isValid={isPincodeValid}
            />
          </div>

          {/* Volunteer Role Specifics */}
          {role === 'volunteer' ? (
            <div className="space-y-4 pt-4 border-t border-stone-100">
              <div>
                <label className="text-[13px] font-semibold text-[#292929] block mb-2">
                  Languages Spoken <span className="text-[11px] font-normal text-[#9F9F9F]">(35% Match Weight)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGES_LIST.map(lang => {
                    const active = languages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleArrayItem(languages, setLanguages, lang)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                          active
                            ? 'bg-[#292929] text-white border-[#292929]'
                            : 'bg-white text-[#292929] border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        {lang} {active && '✓'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[13px] font-semibold text-[#292929] block mb-2">
                  Skills & Activities <span className="text-[11px] font-normal text-[#9F9F9F]">(30% Match Weight)</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SKILLS_LIST.map(skill => {
                    const active = skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleArrayItem(skills, setSkills, skill)}
                        className={`p-2.5 rounded-lg text-xs font-semibold text-left border transition ${
                          active
                            ? 'bg-warmth-50 border-warmth-500 text-warmth-900'
                            : 'bg-white border-stone-200 text-[#292929] hover:border-stone-400'
                        }`}
                      >
                        {skill} {active && '✓'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[13px] font-semibold text-[#292929] block mb-2">
                  Available Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAYS_LIST.map(day => {
                    const active = weekdays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleArrayItem(weekdays, setWeekdays, day)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                          active
                            ? 'bg-[#64C661] text-white border-[#64C661]'
                            : 'bg-white text-[#292929] border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>For senior resident safety, new volunteer profiles are reviewed by Platform Admins before slot booking.</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-4 border-t border-stone-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  label="Old-Age Home / Residence Name"
                  required
                  icon={Building2}
                  value={homeName}
                  onChange={e => setHomeName(e.target.value)}
                  placeholder="e.g. Karuna Senior Living"
                  isValid={homeName.trim().length >= 3}
                />
                <FormInput
                  label="Resident Capacity"
                  required
                  type="number"
                  icon={Users}
                  min={5}
                  max={500}
                  value={capacity}
                  onChange={e => setCapacity(parseInt(e.target.value) || 30)}
                  isValid={capacity >= 5}
                />
              </div>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full">
            {loading ? 'Creating Account...' : 'Complete Registration'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs">
          <span className="text-[#909090]">Already have an account?</span>
          <Link to="/login" className="font-bold text-warmth-700 hover:text-warmth-800 hover:underline">
            Sign In →
          </Link>
        </div>
      </div>
    </div>
  );
}
