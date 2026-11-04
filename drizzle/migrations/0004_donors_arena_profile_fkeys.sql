-- Link organiser/user IDs on app tables to profiles so PostgREST can embed profile details.
ALTER TABLE public.campaigns
  ADD CONSTRAINT campaigns_organiser_id_fkey FOREIGN KEY (organiser_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.withdrawals
  ADD CONSTRAINT withdrawals_organiser_id_fkey FOREIGN KEY (organiser_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.verification_submissions
  ADD CONSTRAINT verification_submissions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.donations
  ADD CONSTRAINT donations_donor_id_fkey FOREIGN KEY (donor_id) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.campaign_comments
  ADD CONSTRAINT campaign_comments_author_id_fkey FOREIGN KEY (author_id) REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.activation_payments
  ADD CONSTRAINT activation_payments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;