import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { transaction_request_id, donation_id } = await req.json();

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
      // Mark donation as completed
      await supabase
        .from('donations')
        .update({
          status: 'completed',
          payment_reference: TransactionReceipt,
          mpesa_receipt: TransactionReceipt,
        })
        .eq('id', donation_id);

      // Insert receipt
      await supabase.from('donation_receipts').insert({
        donation_id,
        receipt_number: TransactionReceipt,
      });

      // Get campaign organiser to notify them
      const { data: donation } = await supabase
        .from('donations')
        .select('campaign_id')
        .eq('id', donation_id)
        .single();

      if (donation?.campaign_id) {
        const { data: campaign } = await supabase
          .from('campaigns')
          .select('organiser_id')
          .eq('id', donation.campaign_id)
          .single();

        if (campaign?.organiser_id) {
          await supabase.from('notifications').insert({
            user_id: campaign.organiser_id,
            type: 'donation_received',
            title: 'New donation received',
            message: `A donation of KES ${TransactionAmount} was completed.`,
            link: '/dashboard/donations',
          });
        }
      }

      return new Response(
        JSON.stringify({ status: 'completed', receipt: TransactionReceipt }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (
      TransactionStatus === 'Failed' ||
      TransactionStatus === 'Cancelled' ||
      (ResultCode !== '200' && ResultCode !== undefined)
    ) {
      await supabase
        .from('donations')
        .update({ status: 'failed' })
        .eq('id', donation_id);

      return new Response(
        JSON.stringify({ status: 'failed' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Still pending
    return new Response(
      JSON.stringify({ status: 'pending' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    console.error('check-payment-status error:', err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
