import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { user_id, phone_number } = await req.json();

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

    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    // Read activation fee from platform_settings
    const { data: settings, error: settingsError } = await supabase
      .from('platform_settings')
      .select('activation_fee')
      .limit(1)
      .single();

    if (settingsError || !settings) {
      return new Response(
        JSON.stringify({ error: 'Could not read activation fee from platform_settings' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const activation_fee = settings.activation_fee;

    // Create pending activation_payment row
    const paymentRef = 'ACT-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const { data: activation_payment, error: insertError } = await supabase
      .from('activation_payments')
      .insert({
        user_id,
        amount: activation_fee,
        payment_reference: paymentRef,
        status: 'pending',
        phone_number,
      })
      .select('id')
      .single();

    if (insertError || !activation_payment) {
      return new Response(
        JSON.stringify({ error: 'Failed to create activation payment record' }),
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
        amount: String(activation_fee),
        msisdn: phone_number,
        reference: 'ACTIVATION-' + activation_payment.id,
      }),
    });

    const paywaveData = await paywaveRes.json();

    if (paywaveData.ResponseCode === '0') {
      // Update activation_payment with transaction IDs
      await supabase
        .from('activation_payments')
        .update({
          transaction_request_id: paywaveData.transaction_request_id,
          checkout_request_id: paywaveData.CheckoutRequestID,
        })
        .eq('id', activation_payment.id);
    }

    return new Response(
      JSON.stringify({ ...paywaveData, activation_payment_id: activation_payment.id }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    console.error('initiate-activation-payment error:', err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
