-- Add payment tracking columns to donations
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS transaction_request_id TEXT;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS checkout_request_id TEXT;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS mpesa_receipt TEXT;

-- Add payment tracking columns to activation_payments
ALTER TABLE public.activation_payments ADD COLUMN IF NOT EXISTS transaction_request_id TEXT;
ALTER TABLE public.activation_payments ADD COLUMN IF NOT EXISTS checkout_request_id TEXT;
ALTER TABLE public.activation_payments ADD COLUMN IF NOT EXISTS phone_number TEXT;

-- Donors Arena Community Fund campaign
INSERT INTO public.campaigns (id, organiser_id, category_id, title, slug, summary, description, target_amount, status, is_featured, county, location, beneficiary_name, beneficiary_relationship)
SELECT 
  '00000000-0000-0000-0000-000000000099'::uuid,
  (SELECT id FROM public.profiles WHERE email = 'admin@donorsarena.com' LIMIT 1),
  (SELECT id FROM public.campaign_categories WHERE slug = 'community-development' LIMIT 1),
  'Donors Arena Community Fund',
  'donors-arena-community-fund',
  'Supporting platform growth through organiser activation contributions.',
  'Every organiser who activates their account contributes KES 500 to this community fund, helping sustain the Donors Arena platform and its mission to connect donors with those in need.',
  10000000,
  'approved',
  false,
  'Nairobi',
  'Nairobi CBD',
  'Donors Arena Platform',
  'Platform'
WHERE NOT EXISTS (
  SELECT 1 FROM public.campaigns WHERE id = '00000000-0000-0000-0000-000000000099'::uuid
);

-- Delete policy for campaigns (was missing — blocked organisers from deleting their own campaigns)
CREATE POLICY IF NOT EXISTS delete_own_campaigns ON public.campaigns FOR DELETE TO authenticated USING (organiser_id = auth.uid());
