-- Create a profile for every new auth user (Supabase Auth lifecycle exception).
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, account_type, verification_status, activation_status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1)),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'phone', ''), NEW.phone, ''),
    COALESCE(NEW.raw_user_meta_data->>'account_type', 'individual'),
    'unverified',
    'inactive'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill the profile for the admin account registered before this trigger existed.
INSERT INTO public.profiles (id, email, full_name, phone, account_type, verification_status, activation_status)
VALUES ('ce49de28-5f68-4c0f-9ae5-44c1ff8f117b', 'admin2@donorsarena.com', 'Donors Arena Admin', '+254700000001', 'individual', 'approved', 'active')
ON CONFLICT (id) DO NOTHING;