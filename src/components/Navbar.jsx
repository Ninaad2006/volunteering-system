import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Heart,
  Users,
  Home,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  Clock,
  Sparkles,
  Bell,
  Sun,
  Eye,
  X,
  Zap,
  Award
} from 'lucide-react';

export default function Navbar() {
  const { user, profile, role, isApproved, logout, selectDemoUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Accessibility States
  const [largeFont, setLargeFont] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  // Notification Drawer
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Waitlist Auto-Promotion!',
      message: 'A confirmed slot opened for "Bhakti & Classical Music Session". You were automatically moved from Waitlist to Confirmed!',
      time: '10 mins ago',
      type: 'promotion',
      unread: true
    },
    {
      id: 'notif-2',
      title: 'Attendance Verified (+2.0 hrs)',
      message: 'Coordinator Smt. Rajeshwari Rao verified your attendance for Kannada Newspaper Reading. Total hours updated to 18.5!',
      time: '2 hours ago',
      type: 'attendance',
      unread: true
    },
    {
      id: 'notif-3',
      title: 'Upcoming Activity Reminder',
      message: 'Gentle reminder for your session tomorrow at Karuna Senior Living & Care Home.',
      time: '1 day ago',
      type: 'reminder',
      unread: false
    }
  ]);

  const unreadCount = notifications.filter(n => n.unread).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Toggle large font mode on document body
  const toggleLargeFont = () => {
    const next = !largeFont;
    setLargeFont(next);
    if (next) {
      document.documentElement.classList.add('text-lg');
    } else {
      document.documentElement.classList.remove('text-lg');
    }
  };

  // Toggle high contrast mode
  const toggleHighContrast = () => {
    const next = !highContrast;
    setHighContrast(next);
    if (next) {
      document.documentElement.classList.add('contrast-125');
    } else {
      document.documentElement.classList.remove('contrast-125');
    }
  };

  const navLinkClass = (path, startsWith = false) => {
    const active = startsWith
      ? location.pathname.startsWith(path)
      : location.pathname === path;
    return `px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
      active
        ? 'bg-warmth-100 text-warmth-900 border border-warmth-300 font-bold'
        : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
    }`;
  };

  const handleRoleSwitch = (targetRole) => {
    selectDemoUser(targetRole);
    if (targetRole === 'admin') {
      navigate('/admin');
    } else if (targetRole === 'coordinator') {
      navigate('/coordinator');
    } else {
      navigate('/opportunities');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-stone-200 shadow-xs">
      {/* Top Banner: Quick Persona Switcher & Elder-Friendly Accessibility Controls */}
      <div className="bg-stone-900 text-white text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-warmth-400 shrink-0" />
          <span className="text-stone-300 hidden sm:inline">Role Switcher:</span>
          <button
            onClick={() => handleRoleSwitch('volunteer')}
            className={`px-2.5 py-0.5 rounded-lg transition text-[11px] font-bold ${
              role === 'volunteer' ? 'bg-warmth-600 text-white shadow-xs' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            Volunteer (Ananya)
          </button>
          <button
            onClick={() => handleRoleSwitch('coordinator')}
            className={`px-2.5 py-0.5 rounded-lg transition text-[11px] font-bold ${
              role === 'coordinator' ? 'bg-warmth-600 text-white shadow-xs' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            Coordinator (Rajeshwari)
          </button>
          <button
            onClick={() => handleRoleSwitch('admin')}
            className={`px-2.5 py-0.5 rounded-lg transition text-[11px] font-bold ${
              role === 'admin' ? 'bg-warmth-600 text-white shadow-xs' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            Admin (Command Center)
          </button>
        </div>

        {/* Accessibility Toggles: Elder-Friendly Font & Contrast */}
        <div className="flex items-center gap-2 text-stone-400">
          <div className="flex items-center gap-1 bg-stone-800/80 px-2 py-0.5 rounded-lg border border-stone-700">
            <span className="text-[10px] text-stone-400 uppercase font-semibold">Accessibility:</span>
            <button
              onClick={toggleLargeFont}
              className={`px-1.5 py-0.2 rounded text-[10px] font-black transition ${
                largeFont ? 'bg-warmth-600 text-white' : 'text-stone-300 hover:text-white'
              }`}
              title="Toggle Large Text for elders"
            >
              A+
            </button>
            <button
              onClick={toggleHighContrast}
              className={`px-1.5 py-0.2 rounded text-[10px] font-bold transition ${
                highContrast ? 'bg-warmth-600 text-white' : 'text-stone-300 hover:text-white'
              }`}
              title="Toggle High Contrast for low vision"
            >
              Contrast
            </button>
          </div>

          {isApproved ? (
            <span className="hidden md:inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
              <CheckCircle2 className="w-3 h-3" /> Approved
            </span>
          ) : (
            <span className="hidden md:inline-flex items-center gap-1 text-amber-400 font-semibold text-[11px]">
              <Clock className="w-3 h-3" /> Pending Approval
            </span>
          )}
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-warmth-500 to-warmth-700 flex items-center justify-center text-white shadow-md shadow-warmth-500/20 group-hover:scale-105 transition-transform">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-stone-900 flex items-center gap-1.5">
                SnehSeva
                <span className="text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-warmth-100 text-warmth-800">
                  BLR
                </span>
              </span>
              <p className="text-[11px] text-stone-500 -mt-0.5">Old-Age Home Volunteer Network</p>
            </div>
          </Link>

          {/* Navigation Links based on Role (only when signed in) */}
          {user && (
          <nav className="hidden md:flex items-center gap-1">
            {role === 'volunteer' && (
              <>
                <Link to="/opportunities" className={navLinkClass('/opportunities')}>
                  Browse Opportunities
                </Link>
                <Link to="/my-bookings" className={navLinkClass('/my-bookings')}>
                  My Bookings
                </Link>
                <Link to="/profile" className={navLinkClass('/profile')}>
                  My Skills & Profile
                </Link>
              </>
            )}

            {role === 'coordinator' && (
              <>
                <Link to="/coordinator" className={navLinkClass('/coordinator')}>
                  Residence Dashboard
                </Link>
                <Link to="/coordinator/opportunities" className={navLinkClass('/coordinator/opportunities')}>
                  Manage Activities
                </Link>
                <Link to="/coordinator/attendance" className={navLinkClass('/coordinator/attendance')}>
                  Attendance & Rosters
                </Link>
              </>
            )}

            {role === 'admin' && (
              <>
                <Link to="/admin" className={navLinkClass('/admin')}>
                  Command Center
                </Link>
                <Link to="/admin/verifications" className={navLinkClass('/admin/verifications')}>
                  Approvals Queue
                </Link>
                <Link to="/admin/analytics" className={navLinkClass('/admin/analytics')}>
                  Platform Analytics
                </Link>
                <Link to="/admin/feedback" className={navLinkClass('/admin/feedback')}>
                  Reflections
                </Link>
                <Link to="/admin/leaderboard" className={navLinkClass('/admin/leaderboard')}>
                  Honor Roll
                </Link>
              </>
            )}
          </nav>
          )}

          {/* Right Section: In-App Notifications Bell, User & Logout */}
          <div className="flex items-center gap-3">
            {/* Notification Bell (only when signed in) */}
            {user && (
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition relative"
                title="Notifications & Updates"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-warmth-600 text-white font-black text-[10px] flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* In-App Notifications Drawer Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-stone-200 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                    <div className="flex items-center gap-1.5 font-bold text-sm text-stone-900">
                      <Bell className="w-4 h-4 text-warmth-600" />
                      <span>Notifications</span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-black px-1.5 py-0.2 rounded-full bg-warmth-100 text-warmth-800">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-warmth-700 hover:underline font-semibold"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 rounded-2xl border transition ${
                          n.unread
                            ? 'bg-warmth-50/60 border-warmth-200 shadow-xs'
                            : 'bg-stone-50/60 border-stone-200/60 text-stone-600'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                            {n.type === 'promotion' ? (
                              <Zap className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            ) : n.type === 'attendance' ? (
                              <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                            )}
                            {n.title}
                          </span>
                          <span className="text-[10px] text-stone-400 shrink-0">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-stone-600 mt-1 leading-relaxed">{n.message}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-stone-100 text-center">
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-xs text-stone-500 hover:text-stone-800 font-semibold"
                    >
                      Close Drawer
                    </button>
                  </div>
                </div>
              )}
            </div>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <div className="text-sm font-semibold text-stone-800">{profile?.full_name}</div>
                  <div className="text-xs text-stone-500 capitalize">{role} • {profile?.location || 'Bengaluru'}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-xl transition"
                  title="Log Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-semibold text-[#292929] hover:bg-stone-100 rounded-full transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-semibold bg-[#292929] hover:bg-[#0B0B0B] text-white rounded-full shadow-sm transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
