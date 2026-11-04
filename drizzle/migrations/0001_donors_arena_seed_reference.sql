-- Donors Arena seed: categories, platform settings, demo organiser profiles, admin account.
-- All demo data is fictional (example.com emails, fictional names and references).

INSERT INTO public.campaign_categories (id, name, slug, icon, sort_order) VALUES
('10000000-0000-4000-8000-000000000001', 'Medical & Healthcare', 'medical-healthcare', 'HeartPulse', 1),
('10000000-0000-4000-8000-000000000002', 'Education & School Fees', 'education-school-fees', 'GraduationCap', 2),
('10000000-0000-4000-8000-000000000003', 'Funeral & Bereavement', 'funeral-bereavement', 'Flower2', 3),
('10000000-0000-4000-8000-000000000004', 'Emergency & Disaster Relief', 'emergency-disaster-relief', 'Siren', 4),
('10000000-0000-4000-8000-000000000005', 'Community Development', 'community-development', 'Users', 5),
('10000000-0000-4000-8000-000000000006', 'Children & Family Support', 'children-family-support', 'Baby', 6),
('10000000-0000-4000-8000-000000000007', 'Religious & Church Projects', 'religious-church-projects', 'Church', 7),
('10000000-0000-4000-8000-000000000008', 'Animal Welfare', 'animal-welfare', 'PawPrint', 8),
('10000000-0000-4000-8000-000000000009', 'Environmental Conservation', 'environmental-conservation', 'Leaf', 9),
('10000000-0000-4000-8000-00000000000a', 'Business & Entrepreneurship', 'business-entrepreneurship', 'Briefcase', 10),
('10000000-0000-4000-8000-00000000000b', 'Personal Causes', 'personal-causes', 'Sparkles', 11),
('10000000-0000-4000-8000-00000000000c', 'Other', 'other', 'MoreHorizontal', 12);

INSERT INTO public.platform_settings (id, activation_fee, withdrawal_fee_rate, min_withdrawal, max_withdrawal) VALUES ('80000000-0000-4000-8000-000000000001', 500, 0.10, 1000, 1000000);

INSERT INTO public.profiles (id, email, full_name, phone, country, county, account_type, verification_status, activation_status, is_suspended) VALUES
('20000000-0000-4000-8000-000000000001', 'mary.wanjiku@example.com', 'Mary Wanjiku', '+254712345678', 'Kenya', 'Nairobi', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000002', 'brian.otieno@example.com', 'Brian Otieno', '+254723456789', 'Kenya', 'Kisumu', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000003', 'john.kiptoo@example.com', 'John Kiptoo', '+254734567890', 'Kenya', 'Eldoret', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000004', 'grace.auma@example.com', 'Grace Auma', '+254745678901', 'Kenya', 'Kakamega', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000005', 'peter.mwangi@example.com', 'Peter Mwangi', '+254756789012', 'Kenya', 'Nakuru', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000006', 'sarah.kamau@example.com', 'Sarah Kamau', '+254767890123', 'Kenya', 'Nyeri', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000007', 'david.mutua@example.com', 'David Mutua', '+254778901234', 'Kenya', 'Machakos', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000008', 'esther.njoki@example.com', 'Esther Njoki', '+254789012345', 'Kenya', 'Kiambu', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000009', 'james.ochieng@example.com', 'James Ochieng', '+254790123456', 'Kenya', 'Homa Bay', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-00000000000a', 'faith.wambui@example.com', 'Faith Wambui', '+254701234567', 'Kenya', 'Murang''a', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-00000000000b', 'samuel.kiprono@example.com', 'Samuel Kiprono', '+254712345679', 'Kenya', 'Baringo', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-00000000000c', 'rose.akinyi@example.com', 'Rose Akinyi', '+254723456780', 'Kenya', 'Siaya', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-00000000000d', 'daniel.korir@example.com', 'Daniel Korir', '+254734567891', 'Kenya', 'Kericho', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-00000000000e', 'lucy.waithera@example.com', 'Lucy Waithera', '+254745678902', 'Kenya', 'Thika', 'individual', 'approved', 'active', false),
('20000000-0000-4000-8000-00000000000f', 'michael.omondi@example.com', 'Michael Omondi', '+254756789013', 'Kenya', 'Mombasa', 'organisation', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000010', 'ann.wangari@example.com', 'Ann Wangari', '+254767890124', 'Kenya', 'Nairobi', 'individual', 'pending', 'inactive', false),
('20000000-0000-4000-8000-000000000011', 'paul.njoroge@example.com', 'Paul Njoroge', '+254778901235', 'Kenya', 'Nyandarua', 'individual', 'pending', 'inactive', false),
('20000000-0000-4000-8000-000000000012', 'beatrice.atieno@example.com', 'Beatrice Atieno', '+254789012346', 'Kenya', 'Kisumu', 'individual', 'pending', 'inactive', false),
('20000000-0000-4000-8000-000000000013', 'stephen.chege@example.com', 'Stephen Chege', '+254790123457', 'Kenya', 'Kiambu', 'individual', 'pending', 'inactive', false),
('20000000-0000-4000-8000-000000000014', 'joyce.mumbi@example.com', 'Joyce Mumbi', '+254701234568', 'Kenya', 'Nyeri', 'community', 'pending', 'inactive', false),
('20000000-0000-4000-8000-000000000015', 'felix.otieno@example.com', 'Felix Otieno', '+254712345680', 'Kenya', 'Homa Bay', 'individual', 'rejected', 'inactive', false),
('20000000-0000-4000-8000-000000000016', 'nancy.wanjiru@example.com', 'Nancy Wanjiru', '+254723456781', 'Kenya', 'Nakuru', 'individual', 'approved', 'pending', false),
('20000000-0000-4000-8000-000000000017', 'george.kariuki@example.com', 'George Kariuki', '+254734567892', 'Kenya', 'Nairobi', 'organisation', 'approved', 'active', false),
('20000000-0000-4000-8000-000000000018', 'caroline.jebet@example.com', 'Caroline Jebet', '+254745678903', 'Kenya', 'Eldoret', 'individual', 'info_requested', 'inactive', false),
('20000000-0000-4000-8000-000000000019', 'victor.maina@example.com', 'Victor Maina', '+254756789014', 'Kenya', 'Nairobi', 'individual', 'approved', 'active', true);

INSERT INTO auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) VALUES ('99000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'admin@donorsarena.com', crypt('Arena-Admin-2026!', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Donors Arena Admin"}') ON CONFLICT DO NOTHING;
INSERT INTO auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at) SELECT gen_random_uuid(), id, 'email', 'email', jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true), now(), now(), now() FROM auth.users WHERE email = 'admin@donorsarena.com' ON CONFLICT DO NOTHING;
INSERT INTO public.profiles (id, email, full_name, phone, country, county, account_type, verification_status, activation_status) VALUES ('99000000-0000-4000-8000-000000000001', 'admin@donorsarena.com', 'Donors Arena Admin', '+254700000000', 'Kenya', 'Nairobi', 'individual', 'approved', 'active') ON CONFLICT (id) DO NOTHING;
INSERT INTO public.user_roles (user_id, role) VALUES ('99000000-0000-4000-8000-000000000001', 'admin') ON CONFLICT (user_id) DO NOTHING;
GRANT INSERT ON public.notifications TO authenticated;
CREATE POLICY "insert_admin_notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));