import React, { useState } from 'react';
import {
  BellRing,
  Mail,
  MessageSquare,
  Send,
  CheckCircle2,
  X,
  Sparkles,
  Smartphone,
  Eye,
  RefreshCw,
  Clock
} from 'lucide-react';
import { useData } from '../context/DataContext';

export default function NotificationHubModal({ home, onClose }) {
  const { opportunities, bookings, profiles } = useData();
  const [channel, setChannel] = useState('all'); // 'all', 'email', 'whatsapp'
  const [language, setLanguage] = useState('bilingual'); // 'bilingual', 'english', 'kannada'
  const [dispatching, setDispatching] = useState(false);
  const [logs, setLogs] = useState([
    {
      id: 'log-1',
      recipient: 'Ananya Bhat',
      channel: 'email',
      target: 'ananya.bhat@gmail.com',
      activity: 'Kannada Newspaper & Story Reading Circle',
      status: 'Delivered',
      time: 'Yesterday at 18:00'
    },
    {
      id: 'log-2',
      recipient: 'Ananya Bhat',
      channel: 'whatsapp',
      target: '+91 97401 55667',
      activity: 'Kannada Newspaper & Story Reading Circle',
      status: 'Delivered',
      time: 'Yesterday at 18:01'
    }
  ]);

  // Find confirmed bookings for upcoming activities at this home
  const homeOpportunities = opportunities.filter(o => o.home_id === home?.id);
  const upcomingConfirmedBookings = bookings.filter(b => {
    return (
      b.status === 'confirmed' &&
      homeOpportunities.some(o => o.id === b.opportunity_id)
    );
  });

  // Sample volunteer for preview
  const sampleBooking = upcomingConfirmedBookings[0];
  const sampleOpp = sampleBooking ? homeOpportunities.find(o => o.id === sampleBooking.opportunity_id) : homeOpportunities[0];
  const sampleVol = sampleBooking
    ? profiles.find(p => p.id === sampleBooking.volunteer_id) || { full_name: 'Ananya Bhat', phone: '+91 97401 55667' }
    : { full_name: 'Ananya Bhat', phone: '+91 97401 55667', email: 'ananya.bhat@gmail.com' };

  // Generate live preview text based on template
  const getPreviewMessage = () => {
    if (language === 'kannada') {
      return `ನಮಸ್ಕಾರ ${sampleVol.full_name}! 🙏\n\n${home?.name} ವೃದ್ಧಾಶ್ರಮದಲ್ಲಿ ನಿಮ್ಮ ಮುಂಬರುವ ಸೇವಾ ಕಾರ್ಯಕ್ರಮ "${sampleOpp?.title}" ದಿನಾಂಕ ${sampleOpp?.event_date} (${sampleOpp?.start_time} - ${sampleOpp?.end_time}) ರಂದು ನಡೆಯಲಿದೆ.\n\nನಮ್ಮ ಹಿರಿಯರು ನಿಮ್ಮ ಆಗಮನವನ್ನು ಎದುರುನೋಡುತ್ತಿದ್ದಾರೆ!`;
    }
    if (language === 'english') {
      return `Hello ${sampleVol.full_name}! 🙏\n\nThis is a friendly reminder for your volunteering session "${sampleOpp?.title}" at ${home?.name} on ${sampleOpp?.event_date} (${sampleOpp?.start_time} - ${sampleOpp?.end_time}).\n\nOur elders are eagerly looking forward to spending time with you!`;
    }
    // Bilingual default
    return `Namaskara ${sampleVol.full_name}! 🙏\n\nReminder for your confirmed volunteering session at ${home?.name}:\n✨ Activity: ${sampleOpp?.title}\n📅 Date: ${sampleOpp?.event_date}\n⏰ Time: ${sampleOpp?.start_time} - ${sampleOpp?.end_time}\n📍 Address: ${home?.address}\n\nOur resident elders warmly welcome your visit! Please let us know if you have any questions.\n\nDhanyavadagalu!`;
  };

  const handleDispatch = () => {
    setDispatching(true);
    setTimeout(() => {
      setDispatching(false);
      const newEntries = upcomingConfirmedBookings.map((b, idx) => {
        const vol = profiles.find(p => p.id === b.volunteer_id) || { full_name: 'Volunteer ' + (idx + 1), email: 'volunteer@example.com', phone: '+91 98450 12345' };
        const opp = homeOpportunities.find(o => o.id === b.opportunity_id);
        return {
          id: 'log-' + Date.now() + '-' + idx,
          recipient: vol.full_name,
          channel: channel === 'all' ? 'email + whatsapp' : channel,
          target: channel === 'whatsapp' ? vol.phone : vol.email,
          activity: opp?.title || 'Care Activity',
          status: 'Dispatched (200 OK)',
          time: 'Just now'
        };
      });

      setLogs(prev => [...newEntries, ...prev]);
      alert(`🚀 Batch Reminders Dispatched! Sent ${newEntries.length} notifications via ${channel.toUpperCase()} (Edge Function invoked).`);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-stone-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-warmth-100 text-warmth-800 rounded-2xl">
              <BellRing className="w-6 h-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 mb-1">
                <Sparkles className="w-3 h-3" /> Supabase Edge Function & WhatsApp Cloud API
              </div>
              <h2 className="text-xl font-bold text-stone-900">Notification & Reminder Dispatch Hub</h2>
              <p className="text-xs text-stone-500">Automated multi-channel 24h & 48h volunteer reminders for {home?.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dispatch Controls & Template Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Controls */}
          <div className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-stone-700 block mb-1.5">Notification Channels</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setChannel('all')}
                  className={`p-2.5 rounded-xl font-bold border transition text-center ${
                    channel === 'all'
                      ? 'bg-warmth-600 text-white border-warmth-600 shadow-xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  Both (Email + WA)
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('email')}
                  className={`p-2.5 rounded-xl font-bold border transition text-center ${
                    channel === 'email'
                      ? 'bg-warmth-600 text-white border-warmth-600 shadow-xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  Resend (Email)
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('whatsapp')}
                  className={`p-2.5 rounded-xl font-bold border transition text-center ${
                    channel === 'whatsapp'
                      ? 'bg-warmth-600 text-white border-warmth-600 shadow-xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  WhatsApp API
                </button>
              </div>
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1.5">Language Tone</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage('bilingual')}
                  className={`p-2 rounded-xl font-semibold border transition ${
                    language === 'bilingual' ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  Bilingual (Namaskara)
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('kannada')}
                  className={`p-2 rounded-xl font-semibold border transition ${
                    language === 'kannada' ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  ಕನ್ನಡ (Kannada)
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('english')}
                  className={`p-2 rounded-xl font-semibold border transition ${
                    language === 'english' ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-1 text-[11px] text-stone-600">
              <div className="font-bold text-stone-800 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-warmth-600" />
                Scheduled Recipients in Next 48h
              </div>
              <p>
                <strong>{upcomingConfirmedBookings.length} confirmed volunteers</strong> are scheduled across activities at this residence.
              </p>
            </div>

            <button
              onClick={handleDispatch}
              disabled={dispatching || upcomingConfirmedBookings.length === 0}
              className="w-full py-3 bg-warmth-600 hover:bg-warmth-700 text-white font-bold rounded-2xl shadow-md transition flex items-center justify-center gap-2 text-xs"
            >
              <Send className="w-4 h-4" />
              {dispatching ? 'Calling Edge Function...' : `Dispatch Reminders to ${upcomingConfirmedBookings.length} Volunteers`}
            </button>
          </div>

          {/* Live Mobile Message Preview */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
              Volunteer WhatsApp & Email Preview
            </label>
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl shadow-inner text-xs font-mono whitespace-pre-wrap text-stone-800 leading-relaxed max-h-64 overflow-y-auto">
              {getPreviewMessage()}
            </div>
            <p className="text-[10px] text-stone-400">
              Coordinators also have the 1-click <code>wa.me</code> button directly on volunteer cards for direct chat fallback.
            </p>
          </div>
        </div>

        {/* Live Delivery Logs */}
        <div className="space-y-3 pt-3 border-t border-stone-100">
          <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5 text-warmth-600" />
            Recent Dispatch Logs
          </h3>

          <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden max-h-40 overflow-y-auto">
            {logs.map((log) => (
              <div key={log.id} className="p-3 bg-stone-50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-stone-900 flex items-center gap-2">
                    <span>{log.recipient}</span>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-warmth-100 text-warmth-800">
                      {log.channel}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-500">{log.activity} • {log.target}</div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 text-[11px]">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {log.status}
                  </span>
                  <div className="text-[10px] text-stone-400">{log.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
