import React from 'react';
import { MessageSquare } from 'lucide-react';

export default function WhatsAppButton({ phone, volunteerName, opportunityTitle, homeName, date, time }) {
  if (!phone) return null;

  // Clean phone number (strip spaces, symbols; ensure India code +91 if 10 digits)
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const targetPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

  // Construct warm message in English with Kannada greeting
  const message = `Namaskara ${volunteerName || 'Volunteer'}! 🙏\n\nThis is a gentle reminder from ${homeName || 'our Care Home'} regarding your upcoming volunteering session:\n\n✨ Activity: ${opportunityTitle}\n📅 Date: ${date}\n⏰ Time: ${time}\n\nOur elder residents are warmly looking forward to spending time with you! Please let us know if you have any questions.\n\nDhanyavadagalu!`;

  const waUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-transform active:scale-95"
      title="Open WhatsApp chat with pre-filled reminder message"
    >
      <MessageSquare className="w-3.5 h-3.5" />
      Remind via WhatsApp
    </a>
  );
}
