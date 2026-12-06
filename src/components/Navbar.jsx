import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WeaveLogo from './WeaveLogo';
import Button from './ui/Button';
import Label from './ui/Label';
import {
  Users,
  LogOut,
  CheckCircle2,
  Clock,
  Bell,
  Award,
  Zap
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

  const toggleLargeFont = () => {
    const next = !largeFont;
    setLargeFont(next);
    if (next) {
      document.documentElement.classList.add('text-lg');
    } else {
      document.documentElement.classList.remove('text-lg');
    }
  };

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
    return `px-3.5 py-2 rounded-btn text-sm font-sans transition-colors duration-150 whitespace-nowrap ${
      active
        ? 'bg-ocean text-ink-light font-medium'
        : 'text-ocean hover:bg-beige/30'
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
    <header className="sticky top-0 z-50 bg-cream border-b border-beige">
      {/* Top Bar: Role Switcher & Elder-Friendly Accessibility Controls */}
      <div className="bg-ocean text-ink-light text-xs px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-ink-light shrink-0" strokeWidth={1.5} />
            <span className="text-ink-light/80 hidden sm:inline">Role Switcher:</span>
            <button
              onClick={() => handleRoleSwitch('volunteer')}
              className={`px-2.5 py-1 rounded-btn transition-colors duration-150 text-xs font-medium ${
                role === 'volunteer'
                  ? 'bg-weave text-ink-light'
                  : 'text-ink-light/85 hover:text-ink-light border border-beige/30'
              }`}
            >
              Volunteer (Ananya)
            </button>
            <button
              onClick={() => handleRoleSwitch('coordinator')}
              className={`px-2.5 py-1 rounded-btn transition-colors duration-150 text-xs font-medium ${
                role === 'coordinator'
                  ? 'bg-weave text-ink-light'
                  : 'text-ink-light/85 hover:text-ink-light border border-beige/30'
              }`}
            >
              Coordinator (Rajeshwari)
            </button>
            <button
              onClick={() => handleRoleSwitch('admin')}
              className={`px-2.5 py-1 rounded-btn transition-colors duration-150 text-xs font-medium ${
                role === 'admin'
                  ? 'bg-weave text-ink-light'
                  : 'text-ink-light/85 hover:text-ink-light border border-beige/30'
              }`}
            >
              Admin (Command Center)
            </button>
          </div>

          <div className="flex items-center gap-3 text-ink-light">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-btn border border-beige/30">
              <span className="text-xs uppercase tracking-[0.08em] text-ink-light/80">Accessibility:</span>
              <button
                onClick={toggleLargeFont}
                className={`px-1.5 py-0.5 rounded text-xs font-medium transition-colors duration-150 ${
                  largeFont ? 'bg-weave text-ink-light' : 'text-ink-light/80 hover:text-ink-light'
                }`}
                title="Toggle Large Text for elders"
              >
                A+
              </button>
              <button
                onClick={toggleHighContrast}
                className={`px-1.5 py-0.5 rounded text-xs font-medium transition-colors duration-150 ${
                  highContrast ? 'bg-weave text-ink-light' : 'text-ink-light/80 hover:text-ink-light'
                }`}
                title="Toggle High Contrast for low vision"
              >
                Contrast
              </button>
            </div>

            {user && (
              isApproved ? (
                <span className="hidden md:inline-flex items-center gap-1 text-ink-light font-medium text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-ink-light" strokeWidth={1.5} /> Approved
                </span>
              ) : (
                <span className="hidden md:inline-flex items-center gap-1 text-ink-light/85 font-medium text-xs">
                  <Clock className="w-3.5 h-3.5 text-ink-light" strokeWidth={1.5} /> Pending Approval
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4 gap-6">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 py-1 shrink-0">
            <WeaveLogo size={30} className="text-weave shrink-0" />
            <div className="flex flex-col">
              <span className="font-serif text-2xl tracking-tight text-ocean leading-none">
                Weave Care
              </span>
              <span className="text-xs font-sans text-ocean/80 mt-0.5">
                Care, working together.
              </span>
            </div>
          </Link>

          {/* Navigation Links based on Role (only when signed in) */}
          {user && (
            <nav className="flex items-center gap-1.5 overflow-x-auto">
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

          {/* Right Section: Notifications, User & Logout */}
          <div className="flex items-center gap-3 shrink-0">
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-btn border border-beige bg-cream text-ocean hover:border-ocean transition-colors duration-150 text-sm font-sans"
                  aria-label="Toggle notifications"
                  aria-expanded={showNotifications}
                >
                  <Bell className="w-4 h-4 text-ocean" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Alerts</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-ocean text-ink-light text-xs font-medium leading-none">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 bg-cream rounded-card border border-beige shadow-sm p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-beige pb-3">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-ocean" strokeWidth={1.5} />
                        <Label>Notifications</Label>
                        {unreadCount > 0 && (
                          <span className="text-xs font-medium px-2 py-0.5 rounded-btn bg-ocean text-ink-light">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-ocean hover:underline font-medium transition-colors duration-150"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 rounded-btn border transition-colors duration-150 ${
                            n.unread
                              ? 'bg-ink-light border-ocean/40'
                              : 'bg-cream border-beige'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-medium text-xs text-ocean flex items-center gap-1.5">
                              {n.type === 'promotion' ? (
                                <Zap className="w-3.5 h-3.5 text-ocean shrink-0" strokeWidth={1.5} />
                              ) : n.type === 'attendance' ? (
                                <Award className="w-3.5 h-3.5 text-ocean shrink-0" strokeWidth={1.5} />
                              ) : (
                                <Clock className="w-3.5 h-3.5 text-ocean shrink-0" strokeWidth={1.5} />
                              )}
                              {n.title}
                            </span>
                            <span className="text-xs text-ocean/70 shrink-0">{n.time}</span>
                          </div>
                          <p className="text-xs text-ocean/80 mt-1.5 leading-relaxed">{n.message}</p>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-beige text-right">
                      <button
                        onClick={() => setShowNotifications(false)}
                        className="text-xs text-ocean hover:underline font-medium transition-colors duration-150"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <div className="text-sm font-medium text-ocean">{profile?.full_name}</div>
                  <div className="text-xs text-ocean/75 capitalize">{role} · {profile?.location || 'Bengaluru'}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-ocean hover:bg-beige/30 rounded-btn border border-beige transition-colors duration-150"
                  title="Log Out"
                  aria-label="Log Out"
                >
                  <LogOut className="w-4 h-4 text-ocean" strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link to="/login">
                  <Button variant="secondary" size="sm">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">Get Started</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
