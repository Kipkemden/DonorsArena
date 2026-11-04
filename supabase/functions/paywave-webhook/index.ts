import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    const body = await req.json();
    const {
      ResponseCode,
      TransactionID,
      TransactionAmount,
      TransactionReceipt,
      TransactionDate,
      TransactionReference,
      CheckoutRequestID,
      MerchantRequestID,
      Msisdn,
    } = body;

    if (ResponseCode === 0) {
      // Find the donation by checkout_request_id
      const { data: donation } = await supabase
        .from('donations')
        .select('id, campaign_id')
        .eq('checkout_request_id', CheckoutRequestID)
        .single();

      if (donation) {
        // Update donation to completed
        await supabase
          .from('donations')
          .update({
            status: 'completed',
            payment_reference: TransactionReceipt,
            mpesa_receipt: TransactionReceipt,
          })
          .eq('id', donation.id);

        // Insert receipt record
        await supabase.from('donation_receipts').insert({
          donation_id: donation.id,
          receipt_number: TransactionReceipt,
        });

        // Get organiser from campaign and notify
        if (donation.campaign_id) {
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
      }
    } else {
      // Payment failed — find donation and mark as failed
      const { data: donation } = await supabase
        .from('donations')
        .select('id')
        .eq('checkout_request_id', CheckoutRequestID)
        .single();

      if (donation) {
        await supabase
          .from('donations')
          .update({ status: 'failed' })
          .eq('id', donation.id);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('paywave-webhook error:', err);
    // Always return 200 to prevent Paywave from retrying on our errors
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
