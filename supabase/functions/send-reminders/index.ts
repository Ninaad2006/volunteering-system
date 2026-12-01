// ====================================================================
// Supabase Edge Function: send-reminders
// Multi-Channel Volunteer Reminder Dispatcher (Resend SMTP / WhatsApp Cloud API)
// File: supabase/functions/send-reminders/index.ts
// ====================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const WHATSAPP_ACCESS_TOKEN = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
const WHATSAPP_PHONE_NUMBER_ID = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");

interface ReminderRequest {
  booking_id?: string;
  opportunity_id?: string;
  channel?: "email" | "whatsapp" | "all";
  language?: "bilingual" | "kannada" | "english";
}

serve(async (req) => {
  // CORS Headers
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const body: ReminderRequest = await req.json().catch(() => ({ channel: "all", language: "bilingual" }));
    const targetChannel = body.channel || "all";
    const language = body.language || "bilingual";

    // 1. Fetch upcoming confirmed bookings
    let query = supabase
      .from("bookings")
      .select(`
        id,
        status,
        volunteer:profiles!bookings_volunteer_id_fkey(id, full_name, email, phone),
        opportunity:opportunities!bookings_opportunity_id_fkey(
          id,
          title,
          event_date,
          start_time,
          end_time,
          home:homes!opportunities_home_id_fkey(name, address, pincode)
        )
      `)
      .eq("status", "confirmed");

    if (body.booking_id) {
      query = query.eq("id", body.booking_id);
    } else if (body.opportunity_id) {
      query = query.eq("opportunity_id", body.opportunity_id);
    }

    const { data: upcomingBookings, error: fetchErr } = await query;
    if (fetchErr) throw fetchErr;

    const results = [];

    for (const item of upcomingBookings || []) {
      const vol = item.volunteer;
      const opp = item.opportunity;

      // Construct message text
      let textBody = "";
      if (language === "kannada") {
        textBody = `ನಮಸ್ಕಾರ ${vol.full_name}! 🙏\n\n${opp.home.name} ವೃದ್ಧಾಶ್ರಮದಲ್ಲಿ ನಿಮ್ಮ ಮುಂಬರುವ ಸೇವಾ ಕಾರ್ಯಕ್ರಮ "${opp.title}" ದಿನಾಂಕ ${opp.event_date} (${opp.start_time} - ${opp.end_time}) ರಂದು ನಡೆಯಲಿದೆ.\n\nಸ್ಥಳ: ${opp.home.address}\n\nನಮ್ಮ ಹಿರಿಯರು ನಿಮ್ಮ ಆಗಮನವನ್ನು ಎದುರುನೋಡುತ್ತಿದ್ದಾರೆ!`;
      } else if (language === "english") {
        textBody = `Hello ${vol.full_name}! 🙏\n\nFriendly reminder for your upcoming volunteering session with our elderly residents:\n\n✨ Activity: ${opp.title}\n🏡 Home: ${opp.home.name}\n📍 Address: ${opp.home.address}\n📅 Date: ${opp.event_date} from ${opp.start_time} to ${opp.end_time}\n\nOur elders are looking forward to meeting you!`;
      } else {
        textBody = `Namaskara ${vol.full_name}! 🙏\n\nReminder for your confirmed volunteering session at ${opp.home.name}:\n\n✨ Activity: ${opp.title}\n📅 Date: ${opp.event_date}\n⏰ Time: ${opp.start_time} - ${opp.end_time}\n📍 Address: ${opp.home.address}\n\nOur resident elders warmly welcome your visit! Please let us know if you have any questions.\n\nDhanyavadagalu!`;
      }

      // Channel 1: Resend (SMTP / Transactional Email)
      if ((targetChannel === "email" || targetChannel === "all") && vol?.email) {
        if (RESEND_API_KEY) {
          try {
            const resendRes = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${RESEND_API_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                from: "SnehSeva Eldercare <reminders@eldercare.blr>",
                to: [vol.email],
                subject: `Volunteering Reminder: ${opp.title} at ${opp.home.name}`,
                html: `
                  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1c1917; max-width: 600px; margin: 0 auto; padding: 24px;">
                    <div style="background: linear-gradient(135deg, #e45d1f, #bd4618); color: white; padding: 20px; border-radius: 16px 16px 0 0; text-align: center;">
                      <h1 style="margin: 0; font-size: 22px;">SnehSeva Eldercare Network</h1>
                      <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 13px;">Bengaluru Old-Age Home Volunteer Coordination</p>
                    </div>
                    <div style="background: #ffffff; border: 1px solid #e7e5e4; border-top: none; padding: 24px; border-radius: 0 0 16px 16px;">
                      <h2 style="font-size: 18px; color: #292524; margin-top: 0;">Namaskara, ${vol.full_name}! 🙏</h2>
                      <p style="font-size: 14px; color: #57534e;">This is a gentle reminder for your confirmed volunteering activity with our senior residents:</p>
                      
                      <div style="background: #fffaf5; border: 1px solid #fed7aa; padding: 18px; border-radius: 12px; margin: 20px 0;">
                        <p style="margin: 0 0 8px 0; font-size: 15px;"><strong>✨ Activity:</strong> ${opp.title}</p>
                        <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>🏡 Care Home:</strong> ${opp.home.name}</p>
                        <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>📍 Address:</strong> ${opp.home.address} (PIN: ${opp.home.pincode})</p>
                        <p style="margin: 0; font-size: 14px;"><strong>⏰ Schedule:</strong> ${opp.event_date} • ${opp.start_time} - ${opp.end_time}</p>
                      </div>

                      <p style="font-size: 13px; color: #78716c;">Thank you for dedicating your time, warmth, and companionship to our elders. If you need to make changes, please notify the coordinator via the portal.</p>
                      <hr style="border: none; border-top: 1px solid #f5f5f4; margin: 20px 0;" />
                      <p style="font-size: 12px; color: #a8a29e; text-align: center; margin: 0;">SnehSeva Eldercare Network • Bengaluru, Karnataka</p>
                    </div>
                  </div>
                `,
              }),
            });
            results.push({ bookingId: item.id, recipient: vol.email, channel: "email", status: resendRes.ok ? "sent" : "error" });
          } catch (err) {
            results.push({ bookingId: item.id, recipient: vol.email, channel: "email", status: "failed", error: String(err) });
          }
        } else {
          // Mock / Development Logging
          results.push({ bookingId: item.id, recipient: vol.email, channel: "email", status: "simulated_success", note: "Set RESEND_API_KEY in Supabase secrets for production dispatch." });
        }
      }

      // Channel 2: WhatsApp Cloud API
      if ((targetChannel === "whatsapp" || targetChannel === "all") && vol?.phone) {
        if (WHATSAPP_ACCESS_TOKEN && WHATSAPP_PHONE_NUMBER_ID) {
          try {
            const cleanPhone = vol.phone.replace(/[^0-9]/g, "");
            const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

            const waRes = await fetch(
              `https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`,
              {
                method: "POST",
                headers: {
                  "Authorization": `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  messaging_product: "whatsapp",
                  to: waPhone,
                  type: "text",
                  text: { body: textBody },
                }),
              }
            );
            results.push({ bookingId: item.id, recipient: waPhone, channel: "whatsapp", status: waRes.ok ? "sent" : "error" });
          } catch (err) {
            results.push({ bookingId: item.id, recipient: vol.phone, channel: "whatsapp", status: "failed", error: String(err) });
          }
        } else {
          // Mock / Development Logging
          results.push({ bookingId: item.id, recipient: vol.phone, channel: "whatsapp", status: "simulated_success", note: "Set WHATSAPP_ACCESS_TOKEN in Supabase secrets. Fallback wa.me button is active in frontend." });
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        channel: targetChannel,
        language,
        totalBookings: upcomingBookings?.length || 0,
        results
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
