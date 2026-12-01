import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FormInput from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import {
  Heart,
  ArrowRight,
  Lock,
  Mail,
  ShieldCheck,
  KeyRound,
  User,
  Home,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';

export default function Login() {
  const { login, resetPassword, isLiveAuth } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password mode
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isPasswordValid = password.length >= 6;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        toast.success(`Welcome back! Signed in as ${res.role}.`);
        if (res.role === 'admin') {
          navigate('/admin');
        } else if (res.role === 'coordinator') {
          navigate('/coordinator');
        } else {
          navigate('/opportunities');
        }
      } else {
        setError(res.error || 'Failed to sign in');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await resetPassword(email);
      if (res.success) {
        setResetSent(true);
        toast.info(res.message);
      } else {
        setError(res.error || 'Could not send reset email.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (roleEmail, rolePassword) => {
    setForgotMode(false);
    setResetSent(false);
    setEmail(roleEmail);
    setPassword(rolePassword);
    setError('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Login Card — Figma Design System LogIn (248:8765) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 shadow-[0_4px_24px_rgba(41,41,41,0.08)] p-7 sm:p-10 space-y-7">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-warmth-500 to-warmth-700 rounded-xl flex items-center justify-center text-white shadow-sm">
                <Heart className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h1 className="text-[22px] font-bold tracking-tight text-[#292929] leading-none">
                  {forgotMode ? 'Reset Password' : 'Sign In'}
                </h1>
                <p className="text-xs text-[#909090] mt-1">
                  SnehSeva BLR • Eldercare Volunteer Network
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

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg font-medium">
              {error}
            </div>
          )}

          {forgotMode ? (
            <form onSubmit={handleResetPassword} className="space-y-5">
              {resetSent ? (
                <div className="p-4 bg-emerald-50 border border-[#64C661]/40 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold text-xs">
                    <CheckCircle2 className="w-4 h-4 text-[#64C661]" />
                    Reset Link Dispatched
                  </div>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    If an account exists for <span className="font-semibold">{email}</span>, we've sent password reset instructions.
                  </p>
                </div>
              ) : (
                <FormInput
                  label="Account Email"
                  required
                  type="email"
                  icon={Mail}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  isValid={isEmailValid}
                  helperText="We'll send a secure password recovery link to this email."
                />
              )}

              <div className="flex flex-col gap-3">
                {!resetSent && (
                  <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full">
                    {loading ? 'Sending Reset Link...' : 'Send Reset Instructions'}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(false);
                    setResetSent(false);
                    setError('');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#909090] hover:text-[#292929] py-2 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Sign In
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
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
                placeholder="Enter your password"
                isValid={isPasswordValid}
                helperText="Forgot your password?"
                onHelperClick={() => {
                  setForgotMode(true);
                  setError('');
                }}
              />

              <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full mt-2">
                {loading ? 'Authenticating...' : 'Continue'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          )}

          <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="text-[#909090]">New to SnehSeva?</span>
            <Link to="/register" className="font-bold text-warmth-700 hover:text-warmth-800 hover:underline">
              Create an account →
            </Link>
          </div>
        </div>

        {/* Side Panel: Quick Demo Credentials for Testing */}
        <div className="lg:col-span-5 bg-white/80 backdrop-blur rounded-2xl border border-stone-200/80 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-warmth-600" />
              <h2 className="text-sm font-bold text-[#292929]">Quick Demo Accounts</h2>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#909090]">
              1-Click Autofill
            </span>
          </div>

          <p className="text-xs text-[#909090] leading-relaxed">
            Click any role below to autofill credentials, or register your own real Supabase account.
          </p>

          <div className="space-y-2.5">
            {/* Admin */}
            <button
              type="button"
              onClick={() => fillCredentials('admin@snehseva.org', 'Admin@12345')}
              className="w-full p-3 bg-white hover:bg-warmth-50/70 border border-stone-200 hover:border-warmth-400 rounded-xl transition text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#292929] block group-hover:text-warmth-800">
                    Platform Admin
                  </span>
                  <span className="text-[11px] text-[#909090] font-mono">admin@snehseva.org</span>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-1 rounded-md bg-stone-100 text-[#292929]">
                Admin@12345
              </span>
            </button>

            {/* Coordinator */}
            <button
              type="button"
              onClick={() => fillCredentials('coordinator@karuna.org', 'Coord@12345')}
              className="w-full p-3 bg-white hover:bg-warmth-50/70 border border-stone-200 hover:border-warmth-400 rounded-xl transition text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-warmth-100 text-warmth-800 flex items-center justify-center shrink-0">
                  <Home className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#292929] block group-hover:text-warmth-800">
                    Care Home Coordinator
                  </span>
                  <span className="text-[11px] text-[#909090] font-mono">coordinator@karuna.org</span>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-1 rounded-md bg-stone-100 text-[#292929]">
                Coord@12345
              </span>
            </button>

            {/* Volunteer */}
            <button
              type="button"
              onClick={() => fillCredentials('volunteer@gmail.com', 'Vol@12345')}
              className="w-full p-3 bg-white hover:bg-warmth-50/70 border border-stone-200 hover:border-warmth-400 rounded-xl transition text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#292929] block group-hover:text-warmth-800">
                    Volunteer (Ananya)
                  </span>
                  <span className="text-[11px] text-[#909090] font-mono">volunteer@gmail.com</span>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-1 rounded-md bg-stone-100 text-[#292929]">
                Vol@12345
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
