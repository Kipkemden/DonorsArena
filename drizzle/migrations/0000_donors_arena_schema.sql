create type public.app_role as enum ('donor', 'organiser', 'admin');

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'organiser',
  created_at timestamptz default now()
);

grant select, insert on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create policy "select_roles" on public.user_roles for select
  to authenticated using (auth.uid() = user_id);
create policy "insert_own_role" on public.user_roles for insert
  to authenticated with check (auth.uid() = user_id and role in ('donor', 'organiser'));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create policy "select_admin_roles" on public.user_roles for select
  to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.profiles (
  id uuid primary key,
  email text not null,
  full_name text not null,
  phone text not null,
  country text not null default 'Kenya',
  county text,
  town text,
  date_of_birth date,
  account_type text not null default 'individual' check (account_type in ('individual', 'organisation', 'community')),
  id_number text,
  organisation_name text,
  registration_number text,
  avatar_url text,
  bio text,
  verification_status text not null default 'unverified' check (verification_status in ('unverified', 'pending', 'approved', 'rejected', 'info_requested')),
  activation_status text not null default 'inactive' check (activation_status in ('inactive', 'pending', 'active', 'waived')),
  is_suspended boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

grant select on public.profiles to anon, authenticated;
grant update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create policy "select_profiles_public" on public.profiles for select
  to anon, authenticated using (true);
create policy "insert_own_profile" on public.profiles for insert
  to authenticated with check (auth.uid() = id);
create policy "update_own_profile" on public.profiles for update
  to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "update_admin_profiles" on public.profiles for update
  to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.verification_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  id_number text,
  id_front_url text,
  id_back_url text,
  selfie_url text,
  proof_of_residence_url text,
  supporting_docs_url text,
  account_type text,
  organisation_name text,
  registration_number text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'info_requested')),
  admin_note text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

grant select, insert, update on public.verification_submissions to authenticated;
grant all on public.verification_submissions to service_role;
alter table public.verification_submissions enable row level security;

create policy "select_own_verification" on public.verification_submissions for select
  to authenticated using (auth.uid() = user_id);
create policy "select_admin_verification" on public.verification_submissions for select
  to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "insert_own_verification" on public.verification_submissions for insert
  to authenticated with check (auth.uid() = user_id);
create policy "update_admin_verification" on public.verification_submissions for update
  to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.campaign_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text not null,
  description text,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

grant select on public.campaign_categories to anon, authenticated;
grant all on public.campaign_categories to service_role;
alter table public.campaign_categories enable row level security;

create policy "select_categories" on public.campaign_categories for select
  to anon, authenticated using (true);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  description text not null,
  category_id uuid not null references public.campaign_categories(id),
  organiser_id uuid not null,
  beneficiary_name text not null,
  beneficiary_relationship text not null,
  county text not null,
  location text not null,
  target_amount numeric(14,2) not null check (target_amount > 0),
  currency text not null default 'KES',
  cover_image_url text not null,
  video_url text,
  reason text not null,
  fund_breakdown text not null,
  duration_days int not null default 30 check (duration_days > 0),
  status text not null default 'draft' check (status in ('draft', 'pending_review', 'approved', 'rejected', 'suspended', 'completed', 'expired')),
  is_featured boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  approved_at timestamptz,
  ends_at timestamptz not null default (now() + interval '30 days')
);

grant select on public.campaigns to anon, authenticated;
grant insert, update, delete on public.campaigns to authenticated;
grant all on public.campaigns to service_role;
alter table public.campaigns enable row level security;

create policy "select_approved_campaigns" on public.campaigns for select
  to anon, authenticated using (status = 'approved');
create policy "select_own_campaigns" on public.campaigns for select
  to authenticated using (organiser_id = auth.uid());
create policy "select_admin_campaigns" on public.campaigns for select
  to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "insert_own_campaigns" on public.campaigns for insert
  to authenticated with check (organiser_id = auth.uid());
create policy "update_own_campaigns" on public.campaigns for update
  to authenticated using (organiser_id = auth.uid()) with check (organiser_id = auth.uid());
create policy "update_admin_campaigns" on public.campaigns for update
  to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "delete_own_campaigns" on public.campaigns for delete
  to authenticated using (organiser_id = auth.uid());

create table public.campaign_images (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  image_url text not null,
  caption text,
  created_at timestamptz default now()
);

grant select on public.campaign_images to anon, authenticated;
grant insert, delete on public.campaign_images to authenticated;
grant all on public.campaign_images to service_role;
alter table public.campaign_images enable row level security;

create policy "select_campaign_images" on public.campaign_images for select
  to anon, authenticated using (true);
create policy "insert_own_campaign_images" on public.campaign_images for insert
  to authenticated with check (
    exists (select 1 from public.campaigns where public.campaigns.id = campaign_id and public.campaigns.organiser_id = auth.uid())
  );
create policy "delete_own_campaign_images" on public.campaign_images for delete
  to authenticated using (
    exists (select 1 from public.campaigns where public.campaigns.id = campaign_id and public.campaigns.organiser_id = auth.uid())
  );

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  donor_id uuid,
  donor_name text not null,
  is_anonymous boolean not null default false,
  donor_email text,
  donor_phone text,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'KES',
  payment_method text not null default 'mpesa' check (payment_method in ('mpesa', 'card', 'bank_transfer')),
  payment_reference text not null,
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'refunded', 'chargeback')),
  comment text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

grant select on public.donations to anon, authenticated;
grant insert on public.donations to anon, authenticated;
grant all on public.donations to service_role;
alter table public.donations enable row level security;

create policy "select_completed_donations" on public.donations for select
  to anon, authenticated using (status = 'completed');
create policy "select_own_donations" on public.donations for select
  to authenticated using (donor_id = auth.uid());
create policy "select_organiser_donations" on public.donations for select
  to authenticated using (
    exists (select 1 from public.campaigns where public.campaigns.id = campaign_id and public.campaigns.organiser_id = auth.uid())
  );
create policy "select_admin_donations" on public.donations for select
  to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "insert_donations" on public.donations for insert
  to anon, authenticated with check (true);

create table public.donation_receipts (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations(id) on delete cascade,
  receipt_number text not null unique,
  issued_at timestamptz default now()
);

grant select, insert on public.donation_receipts to anon, authenticated;
grant all on public.donation_receipts to service_role;
alter table public.donation_receipts enable row level security;

create policy "select_receipts" on public.donation_receipts for select
  to anon, authenticated using (true);
create policy "insert_receipts" on public.donation_receipts for insert
  to anon, authenticated with check (true);

create table public.campaign_comments (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  author_name text not null,
  author_id uuid,
  content text not null,
  is_organiser boolean not null default false,
  created_at timestamptz default now()
);

grant select, insert on public.campaign_comments to anon, authenticated;
grant all on public.campaign_comments to service_role;
alter table public.campaign_comments enable row level security;

create policy "select_comments" on public.campaign_comments for select
  to anon, authenticated using (true);
create policy "insert_comments" on public.campaign_comments for insert
  to anon, authenticated with check (true);

create table public.campaign_updates (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz default now()
);

grant select on public.campaign_updates to anon, authenticated;
grant insert, update, delete on public.campaign_updates to authenticated;
grant all on public.campaign_updates to service_role;
alter table public.campaign_updates enable row level security;

create policy "select_updates" on public.campaign_updates for select
  to anon, authenticated using (true);
create policy "insert_own_updates" on public.campaign_updates for insert
  to authenticated with check (
    exists (select 1 from public.campaigns where public.campaigns.id = campaign_id and public.campaigns.organiser_id = auth.uid())
  );
create policy "update_own_updates" on public.campaign_updates for update
  to authenticated using (
    exists (select 1 from public.campaigns where public.campaigns.id = campaign_id and public.campaigns.organiser_id = auth.uid())
  ) with check (
    exists (select 1 from public.campaigns where public.campaigns.id = campaign_id and public.campaigns.organiser_id = auth.uid())
  );
create policy "delete_own_updates" on public.campaign_updates for delete
  to authenticated using (
    exists (select 1 from public.campaigns where public.campaigns.id = campaign_id and public.campaigns.organiser_id = auth.uid())
  );

create table public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  organiser_id uuid not null,
  campaign_id uuid references public.campaigns(id) on delete set null,
  gross_amount numeric(14,2) not null check (gross_amount > 0),
  fee_amount numeric(14,2) not null default 0,
  net_amount numeric(14,2) not null default 0,
  fee_rate numeric(5,4) not null default 0.10,
  payment_destination text not null,
  reference text not null unique,
  payout_reference text,
  status text not null default 'pending' check (status in ('pending', 'under_review', 'approved', 'processing', 'paid', 'rejected', 'failed')),
  admin_note text,
  created_at timestamptz default now(),
  processed_at timestamptz
);

grant select, insert, update on public.withdrawals to authenticated;
grant all on public.withdrawals to service_role;
alter table public.withdrawals enable row level security;

create policy "select_own_withdrawals" on public.withdrawals for select
  to authenticated using (organiser_id = auth.uid());
create policy "select_admin_withdrawals" on public.withdrawals for select
  to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "insert_own_withdrawals" on public.withdrawals for insert
  to authenticated with check (organiser_id = auth.uid());
create policy "update_admin_withdrawals" on public.withdrawals for update
  to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  type text not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  link text,
  created_at timestamptz default now()
);

grant select, update on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;

create policy "select_own_notifications" on public.notifications for select
  to authenticated using (user_id = auth.uid());
create policy "update_own_notifications" on public.notifications for update
  to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'resolved')),
  created_at timestamptz default now()
);

grant select, insert, update on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;

create policy "insert_reports" on public.reports for insert
  to authenticated with check (true);
create policy "select_own_reports" on public.reports for select
  to authenticated using (reporter_id = auth.uid());
create policy "select_admin_reports" on public.reports for select
  to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "update_admin_reports" on public.reports for update
  to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid,
  action text not null,
  entity_type text,
  entity_id text,
  previous_value jsonb,
  new_value jsonb,
  created_at timestamptz default now()
);

grant select, insert on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;

create policy "select_admin_audit" on public.audit_logs for select
  to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "insert_admin_audit" on public.audit_logs for insert
  to authenticated with check (public.has_role(auth.uid(), 'admin') and admin_id = auth.uid());

create table public.platform_settings (
  id uuid primary key default gen_random_uuid(),
  activation_fee numeric(10,2) not null default 500,
  withdrawal_fee_rate numeric(5,4) not null default 0.10,
  min_withdrawal numeric(14,2) not null default 1000,
  max_withdrawal numeric(14,2) not null default 1000000,
  platform_name text not null default 'Donors Arena',
  support_email text not null default 'support@donorsarena.com',
  support_phone text not null default '+254700000000',
  updated_at timestamptz default now()
);

grant select on public.platform_settings to anon, authenticated;
grant update on public.platform_settings to authenticated;
grant all on public.platform_settings to service_role;
alter table public.platform_settings enable row level security;

create policy "select_settings" on public.platform_settings for select
  to anon, authenticated using (true);
create policy "update_admin_settings" on public.platform_settings for update
  to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.activation_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  amount numeric(10,2) not null default 500,
  payment_method text not null default 'mpesa',
  payment_reference text not null unique,
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed')),
  created_at timestamptz default now(),
  completed_at timestamptz
);

grant select, insert on public.activation_payments to authenticated;
grant all on public.activation_payments to service_role;
alter table public.activation_payments enable row level security;

create policy "select_own_activation" on public.activation_payments for select
  to authenticated using (user_id = auth.uid());
create policy "select_admin_activation" on public.activation_payments for select
  to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "insert_own_activation" on public.activation_payments for insert
  to authenticated with check (user_id = auth.uid());

create or replace view public.public_campaigns as
select
  c.id, c.slug, c.title, c.summary, c.description, c.category_id,
  c.organiser_id, c.beneficiary_name, c.beneficiary_relationship,
  c.county, c.location, c.target_amount, c.currency,
  c.cover_image_url, c.video_url, c.reason, c.fund_breakdown,
  c.duration_days, c.status, c.is_featured, c.created_at,
  c.approved_at, c.ends_at,
  p.full_name as organiser_name,
  p.verification_status as organiser_verification,
  p.account_type as organiser_type,
  cat.name as category_name,
  cat.slug as category_slug,
  coalesce(st.total, 0) as total_raised,
  coalesce(st.cnt, 0) as donation_count
from public.campaigns c
left join public.profiles p on p.id = c.organiser_id
left join public.campaign_categories cat on cat.id = c.category_id
left join lateral (
  select sum(d.amount) as total, count(*) as cnt
  from public.donations d
  where d.campaign_id = c.id and d.status = 'completed'
) st on true
where c.status = 'approved';

grant select on public.public_campaigns to anon, authenticated;

create or replace view public.public_donations as
select
  d.id, d.campaign_id, d.donor_name, d.is_anonymous, d.amount,
  d.currency, d.payment_method, d.payment_reference, d.status,
  d.comment, d.created_at,
  c.slug as campaign_slug, c.title as campaign_title
from public.donations d
join public.campaigns c on c.id = d.campaign_id
where d.status = 'completed';

grant select on public.public_donations to anon, authenticated;

create or replace function public.notify_campaign_organiser_on_donation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  organiser uuid;
  title text;
  slug text;
begin
  if new.status = 'completed' then
    select c.organiser_id, c.title, c.slug into organiser, title, slug
    from public.campaigns c where c.id = new.campaign_id;
    if organiser is not null then
      insert into public.notifications (user_id, type, title, message, link)
      values (
        organiser,
        'donation_received',
        'New donation received',
        'Your campaign "' || title || '" received a donation of KES ' || to_char(new.amount, 'FM999999999'),
        '/campaign/' || slug
      );
    end if;
  end if;
  return new;
end $$;

create trigger trg_donation_organiser_notification
after insert on public.donations
for each row execute function public.notify_campaign_organiser_on_donation();

create index if not exists idx_campaigns_organiser on public.campaigns(organiser_id);
create index if not exists idx_campaigns_status on public.campaigns(status);
create index if not exists idx_campaigns_category on public.campaigns(category_id);
create index if not exists idx_campaigns_slug on public.campaigns(slug);
create index if not exists idx_donations_campaign on public.donations(campaign_id);
create index if not exists idx_donations_donor on public.donations(donor_id);
create index if not exists idx_donations_status on public.donations(status);
create index if not exists idx_withdrawals_organiser on public.withdrawals(organiser_id);
create index if not exists idx_withdrawals_status on public.withdrawals(status);
create index if not exists idx_notifications_user on public.notifications(user_id);
create index if not exists idx_verification_user on public.verification_submissions(user_id);
create index if not exists idx_comments_campaign on public.campaign_comments(campaign_id);
create index if not exists idx_updates_campaign on public.campaign_updates(campaign_id);
create index if not exists idx_reports_campaign on public.reports(campaign_id);
create index if not exists idx_audit_admin on public.audit_logs(admin_id);