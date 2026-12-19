// Supabase Edge Function: notify-inquiry
// Optional email notification when a new brand inquiry is submitted.
// Deploy with: supabase functions deploy notify-inquiry
// Secrets: supabase secrets set RESEND_API_KEY=re_... INQUIRY_NOTIFY_EMAIL=hello@zentrox.studio

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const record = payload.record ?? payload;

    const resendKey = Deno.env.get('RESEND_API_KEY');
    const notifyEmail = Deno.env.get('INQUIRY_NOTIFY_EMAIL');

    if (!resendKey || !notifyEmail) {
      return new Response(
        JSON.stringify({ sent: false, reason: 'Email secrets not configured' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;color:#111;max-width:560px">
        <h2 style="margin:0 0 12px">New ZENTROX Project Inquiry</h2>
        <p style="color:#555;margin:0 0 16px"><strong>${record.name}</strong> from <strong>${record.brand}</strong> submitted a brief.</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <tr><td style="padding:6px 0;color:#777">Email</td><td style="padding:6px 0">${record.email}</td></tr>
          <tr><td style="padding:6px 0;color:#777">WhatsApp</td><td style="padding:6px 0">${record.whatsapp || '—'}</td></tr>
          <tr><td style="padding:6px 0;color:#777">Website / IG</td><td style="padding:6px 0">${record.website_or_instagram || '—'}</td></tr>
          <tr><td style="padding:6px 0;color:#777">Creative Type</td><td style="padding:6px 0">${record.creative_type}</td></tr>
          <tr><td style="padding:6px 0;color:#777">Budget</td><td style="padding:6px 0">${record.budget || 'Not specified'}</td></tr>
        </table>
        <div style="margin-top:16px;padding:12px;background:#f8f8f6;border-radius:8px;white-space:pre-wrap">${record.details}</div>
      </div>
    `;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'ZENTROX Studio <inquiries@zentrox.studio>',
        to: [notifyEmail],
        reply_to: record.email,
        subject: `New Inquiry: ${record.brand} (${record.creative_type})`,
        html,
      }),
    });

    return new Response(
      JSON.stringify({ sent: res.ok }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: String(err) }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
