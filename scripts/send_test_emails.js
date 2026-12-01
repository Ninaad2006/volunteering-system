import { Resend } from 'resend';
import fs from 'fs';
import path from 'path';

// Read RESEND_API_KEY from environment or .env file
let apiKey = process.env.RESEND_API_KEY;

if (!apiKey && fs.existsSync('.env')) {
  const envContent = fs.readFileSync('.env', 'utf-8');
  const match = envContent.match(/^RESEND_API_KEY=(.*)$/m);
  if (match) {
    apiKey = match[1].trim().replace(/^['"]|['"]$/g, '');
  }
}

const targetEmail = process.argv[2] || 'ninaadp25csds@rnsit.ac.in';

if (!apiKey || apiKey === 'your_resend_api_key_here') {
  console.error('\n❌ RESEND_API_KEY is not configured yet.');
  console.log('Please add your Resend API key to .env:');
  console.log('RESEND_API_KEY=re_your_api_key_here\n');
  process.exit(1);
}

const resend = new Resend(apiKey);

const TEST_EMAILS = [
  {
    subject: '✨ SnehSeva: Volunteer Booking Confirmed - Karuna Senior Living',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1c1917; max-width: 600px; margin: 0 auto; padding: 24px;">
        <div style="background: linear-gradient(135deg, #e45d1f, #bd4618); color: white; padding: 24px; border-radius: 16px 16px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">SnehSeva Eldercare Network</h1>
          <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 13px;">Bengaluru Old-Age Home Volunteer Coordination</p>
        </div>
        <div style="background: #ffffff; border: 1px solid #e7e5e4; border-top: none; padding: 24px; border-radius: 0 0 16px 16px;">
          <div style="display: inline-block; background: #ecfdf5; color: #065f46; font-weight: bold; font-size: 12px; padding: 4px 10px; border-radius: 20px; border: 1px solid #a7f3d0; margin-bottom: 12px;">
            ✓ Booking Confirmed
          </div>
          <h2 style="font-size: 18px; color: #292524; margin-top: 0;">Namaskara, Ninaad! 🙏</h2>
          <p style="font-size: 14px; color: #57534e;">Your volunteering slot has been confirmed with our senior residents. Here are the details:</p>
          
          <div style="background: #fffaf5; border: 1px solid #fed7aa; padding: 18px; border-radius: 12px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 15px;"><strong>✨ Activity:</strong> Kannada Newspaper & Story Reading Circle</p>
            <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>🏡 Care Residence:</strong> Karuna Senior Living & Care Home</p>
            <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>📍 Address:</strong> 15th Cross, Sampige Road, Malleshwaram (PIN: 560003)</p>
            <p style="margin: 0; font-size: 14px;"><strong>⏰ Schedule:</strong> Saturday Morning • 09:30 AM - 11:30 AM</p>
          </div>

          <p style="font-size: 13px; color: #78716c;">Our elders are eagerly looking forward to reading Prajavani and listening to your stories!</p>
          <hr style="border: none; border-top: 1px solid #f5f5f4; margin: 20px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center; margin: 0;">SnehSeva Eldercare • Malleshwaram, Bengaluru</p>
        </div>
      </div>
    `
  },
  {
    subject: '⏰ 24h Reminder: Volunteering Session Tomorrow at Aananda Nilaya',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1c1917; max-width: 600px; margin: 0 auto; padding: 24px;">
        <div style="background: linear-gradient(135deg, #e45d1f, #bd4618); color: white; padding: 24px; border-radius: 16px 16px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">SnehSeva Eldercare Network</h1>
          <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 13px;">Upcoming Activity Reminder</p>
        </div>
        <div style="background: #ffffff; border: 1px solid #e7e5e4; border-top: none; padding: 24px; border-radius: 0 0 16px 16px;">
          <h2 style="font-size: 18px; color: #292524; margin-top: 0;">Namaskara, Ninaad! 🙏</h2>
          <p style="font-size: 14px; color: #57534e;">This is a friendly 24-hour reminder for your upcoming session with the elders:</p>
          
          <div style="background: #fffaf5; border: 1px solid #fed7aa; padding: 18px; border-radius: 12px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 15px;"><strong>✨ Activity:</strong> Bhakti & Classical Carnatic Music Session</p>
            <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>🏡 Care Residence:</strong> Aananda Nilaya Old Age Residence</p>
            <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>📍 Address:</strong> 32, 9th Main, 4th Block, Jayanagar (PIN: 560041)</p>
            <p style="margin: 0; font-size: 14px;"><strong>⏰ Schedule:</strong> Tomorrow • 04:30 PM - 06:30 PM</p>
          </div>

          <p style="font-size: 13px; color: #78716c;">Feel free to bring your musical instruments or devotion songbooks for evening chai!</p>
          <hr style="border: none; border-top: 1px solid #f5f5f4; margin: 20px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center; margin: 0;">SnehSeva Eldercare • Jayanagar, Bengaluru</p>
        </div>
      </div>
    `
  },
  {
    subject: '⚡ Great News: You have been Promoted from Waitlist to Confirmed!',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1c1917; max-width: 600px; margin: 0 auto; padding: 24px;">
        <div style="background: linear-gradient(135deg, #059669, #047857); color: white; padding: 24px; border-radius: 16px 16px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">SnehSeva Waitlist Alert</h1>
          <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 13px;">Automated Queue Promotion</p>
        </div>
        <div style="background: #ffffff; border: 1px solid #e7e5e4; border-top: none; padding: 24px; border-radius: 0 0 16px 16px;">
          <h2 style="font-size: 18px; color: #292524; margin-top: 0;">A Slot Just Opened Up for You! 🎉</h2>
          <p style="font-size: 14px; color: #57534e;">A confirmed volunteer slot became available and our smart queue system has automatically moved you from the waitlist to <strong>Confirmed</strong>:</p>
          
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 18px; border-radius: 12px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 15px;"><strong>✨ Activity:</strong> Bhakti & Classical Carnatic Music Session</p>
            <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>🏡 Care Residence:</strong> Aananda Nilaya Old Age Residence</p>
            <p style="margin: 0; font-size: 14px;"><strong>📊 Status:</strong> Now Confirmed (Queue #1 Promoted)</p>
          </div>

          <p style="font-size: 13px; color: #78716c;">No action is required from your side. We can't wait to see you there!</p>
          <hr style="border: none; border-top: 1px solid #f5f5f4; margin: 20px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center; margin: 0;">SnehSeva Eldercare Network</p>
        </div>
      </div>
    `
  },
  {
    subject: '🏆 Attendance Verified: 2.0 Service Hours Added to Your Profile',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1c1917; max-width: 600px; margin: 0 auto; padding: 24px;">
        <div style="background: linear-gradient(135deg, #d97706, #b45309); color: white; padding: 24px; border-radius: 16px 16px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">SnehSeva Service Certificate</h1>
          <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 13px;">Attendance Verified</p>
        </div>
        <div style="background: #ffffff; border: 1px solid #e7e5e4; border-top: none; padding: 24px; border-radius: 0 0 16px 16px;">
          <h2 style="font-size: 18px; color: #292524; margin-top: 0;">Thank You, Ninaad! 🙏</h2>
          <p style="font-size: 14px; color: #57534e;">Coordinator Smt. Rajeshwari Rao has verified your attendance for today's session:</p>
          
          <div style="background: #fffbeb; border: 1px solid #fde68a; padding: 18px; border-radius: 12px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 15px;"><strong>✨ Activity:</strong> Kannada Newspaper & Story Reading Circle</p>
            <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>⏰ Hours Credited:</strong> +2.0 Hours</p>
            <p style="margin: 0; font-size: 14px;"><strong>🌟 Reliability Rating:</strong> Maintained at 100%</p>
          </div>

          <p style="font-size: 13px; color: #78716c;">Your presence made a lasting difference in the lives of our resident elders. Please remember to leave your feedback in the portal!</p>
          <hr style="border: none; border-top: 1px solid #f5f5f4; margin: 20px 0;" />
          <p style="font-size: 12px; color: #a8a29e; text-align: center; margin: 0;">SnehSeva Eldercare • Bengaluru</p>
        </div>
      </div>
    `
  }
];

async function sendAll() {
  console.log(`\n📨 Connecting to Resend API to dispatch ${TEST_EMAILS.length} test emails to: ${targetEmail}...\n`);

  for (let i = 0; i < TEST_EMAILS.length; i++) {
    const item = TEST_EMAILS[i];
    try {
      const data = await resend.emails.send({
        from: 'SnehSeva Eldercare <onboarding@resend.dev>',
        to: [targetEmail],
        subject: item.subject,
        html: item.html
      });
      console.log(`[${i + 1}/${TEST_EMAILS.length}] ✓ Sent: "${item.subject}" (ID: ${data.data?.id || 'ok'})`);
    } catch (err) {
      console.error(`[${i + 1}/${TEST_EMAILS.length}] ❌ Failed to send "${item.subject}":`, err.message);
    }
  }

  console.log('\n🎉 Finished test email sequence!\n');
}

sendAll();
