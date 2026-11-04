import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const {
      campaign_id,
      donor_name,
      donor_phone,
      amount,
      donor_email,
      is_anonymous,
      donation_id,
    } = await req.json();

    const api_key = Deno.env.get('PAYWAVE_API_KEY');
    const email = Deno.env.get('PAYWAVE_EMAIL');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!api_key || !email) {
      return new Response(
        JSON.stringify({ error: 'Missing Paywave credentials' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Initiate STK push
    const paywaveRes = await fetch('https://paywavexpress.co.ke/v1/stkpush', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key,
        email,
        amount: String(amount),
        msisdn: donor_phone,
        reference: 'DONATION-' + donation_id,
      }),
    });

    const paywaveData = await paywaveRes.json();

    if (paywaveData.ResponseCode === '0') {
      // Update donation row with transaction IDs
      const supabase = createClient(supabaseUrl!, supabaseServiceKey!);
      const { error: updateError } = await supabase
        .from('donations')
        .update({
          transaction_request_id: paywaveData.transaction_request_id,
          checkout_request_id: paywaveData.CheckoutRequestID,
          status: 'pending',
        })
        .eq('id', donation_id);

      if (updateError) {
        console.error('Failed to update donation:', updateError);
      }
    }

    return new Response(JSON.stringify(paywaveData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('initiate-payment error:', err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
