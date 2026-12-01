# `send-reminders` Supabase Edge Function

Dispatches automated 24-hour and 48-hour volunteer reminders via **Resend (Email)** and the **WhatsApp Business Cloud API**, with frontend `https://wa.me/...` click-to-chat fallback buttons for coordinators.

---

## 1. Secrets Configuration

In your Supabase project dashboard (or via `supabase secrets set`), configure the following keys:

```bash
# 1. Resend API Key for Transactional Reminder Emails
supabase secrets set RESEND_API_KEY=re_your_api_key_here

# 2. WhatsApp Business Cloud API (Meta for Developers)
supabase secrets set WHATSAPP_ACCESS_TOKEN=EAAG...
supabase secrets set WHATSAPP_PHONE_NUMBER_ID=108392019...
```

---

## 2. Testing Locally or Remotely via cURL

### A. Dispatch All Channels (Email + WhatsApp)
```bash
curl -i --location --request POST 'https://khcxbdodmsjeiptydrpn.supabase.co/functions/v1/send-reminders' \
  --header 'Authorization: Bearer YOUR_ANON_OR_SERVICE_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "channel": "all",
    "language": "bilingual"
  }'
```

### B. Dispatch Specific Booking in Kannada
```bash
curl -i --location --request POST 'https://khcxbdodmsjeiptydrpn.supabase.co/functions/v1/send-reminders' \
  --header 'Authorization: Bearer YOUR_ANON_OR_SERVICE_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "booking_id": "55555555-5555-5555-5555-555555555551",
    "channel": "whatsapp",
    "language": "kannada"
  }'
```

---

## 3. Scheduled Automated Cron (via pg_cron)

To automatically dispatch reminders every morning at 08:00 AM IST (02:30 AM UTC), run this in your Supabase SQL editor:

```sql
SELECT cron.schedule(
    'daily-volunteer-reminders',
    '30 2 * * *',
    $$
    SELECT net.http_post(
        url := 'https://khcxbdodmsjeiptydrpn.supabase.co/functions/v1/send-reminders',
        headers := '{"Content-Type": "application/json", "Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb,
        body := '{"channel": "all"}'::jsonb
    );
    $$
);
```
