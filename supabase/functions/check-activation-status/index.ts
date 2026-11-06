import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { transaction_request_id, activation_payment_id } = await req.json();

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

    // Check transaction status with Paywave
    const statusRes = await fetch('https://paywavexpress.co.ke/v1/tstatus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key, email, transaction_request_id }),
    });

    const statusData = await statusRes.json();

    const { ResultCode, TransactionStatus, TransactionReceipt, TransactionAmount } = statusData;

    if (ResultCode === '200' && TransactionStatus === 'Completed') {
      // Get activation payment details
      const { data: activationPayment } = await supabase
        .from('activation_payments')
        .select('user_id, amount')
        .eq('id', activation_payment_id)
        .single();

      if (!activationPayment) {
        return new Response(
          JSON.stringify({ error: 'Activation payment record not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        );
      }

      const { user_id } = activationPayment;
      const activation_amount = activationPayment.amount;

      // Mark activation payment as completed
      await supabase
        .from('activation_payments')
        .update({ status: 'completed' })
        .eq('id', activation_payment_id);

      // Activate the user profile
      await supabase
        .from('profiles')
        .update({ activation_status: 'active' })
        .eq('id', user_id);

      // Notify the user
      await supabase.from('notifications').insert({
        user_id,
        type: 'verification_approved',
        title: 'Account activated!',
        message: 'Your account has been activated. You can now request withdrawals.',
        link: '/dashboard/activation',
      });

      // Record activation fee as a donation to the organiser's own first campaign
      // (the KES 500 is not kept by Donors Arena — it goes directly to the organiser)
      const { data: ownCampaign } = await supabase
        .from('campaigns')
        .select('id, title')
        .eq('organiser_id', user_id)
        .in('status', ['approved', 'pending_review'])
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();

      // If organiser has a campaign, credit it there; otherwise fall back to community fund
      const targetCampaignId = ownCampaign?.id ?? '00000000-0000-0000-0000-000000000099';

      await supabase.from('donations').insert({
        campaign_id: targetCampaignId,
        donor_id: user_id,
        donor_name: 'Activation Contribution',
        is_anonymous: false,
        amount: activation_amount,
        currency: 'KES',
        payment_method: 'mpesa',
        payment_reference: TransactionReceipt,
        status: 'completed',
      });

      return new Response(
        JSON.stringify({ status: 'completed' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (TransactionStatus === 'Pending') {
      return new Response(
        JSON.stringify({ status: 'pending' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Failed or cancelled
    await supabase
      .from('activation_payments')
      .update({ status: 'failed' })
      .eq('id', activation_payment_id);

    return new Response(
      JSON.stringify({ status: 'failed' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    console.error('check-activation-status error:', err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
