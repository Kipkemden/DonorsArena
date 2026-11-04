import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { StatusBadge, EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { useAuth } from '@/lib/auth';
import { formatMoney, formatMoneyShort, timeAgo } from '@/lib/utils';
import type { Campaign, Donation, Notification, VerificationSubmission } from '@/lib/types';
import {
  Megaphone,
  HeartHandshake,
  Banknote,
  Users,
  BadgeCheck,
  Plus,
  Bell,
  ArrowRight,
} from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/')({
  head: () => ({ meta: [{ title: 'Dashboard — Donors Arena' }, { name: 'description', content: 'Your organiser dashboard overview.' }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, profile } = useAuth();
  const uid = user?.id;

  const { data: campaigns, isPending: p1 } = useQuery({
    queryKey: ['my-campaigns', uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*, campaign_categories(name, slug)')
        .eq('organiser_id', uid!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as (Campaign & { campaign_categories?: { name: string } | null })[];
    },
  });

  const { data: donations, isPending: p2 } = useQuery({
    queryKey: ['organiser-donations', uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('donations')
        .select('*, campaigns!inner(title, slug, organiser_id)')
        .eq('campaigns.organiser_id', uid!)
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data as (Donation & { campaigns: { title: string; slug: string } })[];
    },
  });

  const { data: notifications } = useQuery({
    queryKey: ['notifications', uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', uid!)
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data as Notification[];
    },
  });

  const completed = (donations ?? []).filter((d) => d.status === 'completed');
  const totalRaised = completed.reduce((s, d) => s + Number(d.amount), 0);
  const activeCount = (campaigns ?? []).filter((c) => c.status === 'approved').length;

  const { data: submissions } = useQuery({
    queryKey: ['my-verification', uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('verification_submissions')
        .select('*')
        .eq('user_id', uid!)
        .order('created_at', { ascending: false })
        .limit(1);
      if (error) throw error;
      return data as VerificationSubmission[];
    },
  });

  return (
    <DashboardShell title="Overview">
      <div className="space-y-6">
        <p className="text-sm text-charcoal-400">
          Karibu, <span className="font-semibold text-charcoal-500">{profile?.full_name}</span> — here's how your fundraising is going.
        </p>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: Megaphone, label: 'Active campaigns', value: String(activeCount) },
            { icon: HeartHandshake, label: 'Total raised', value: formatMoneyShort(totalRaised) },
            { icon: Users, label: 'Supporters', value: String(completed.length) },
            { icon: Banknote, label: 'Live campaigns', value: String((campaigns ?? []).length) },
          ].map((s) => (
            <div key={s.label} className="card flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">{s.label}</p>
                <p className="font-serif text-xl font-semibold text-midnight-700">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent donations */}
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-midnight-700">Recent donations</h2>
              <Link to="/dashboard/donations" className="text-sm font-medium text-emerald-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4">
              {p1 || p2 ? (
                <TableSkeleton rows={5} cols={4} />
              ) : completed.length === 0 ? (
                <EmptyState
                  icon={HeartHandshake}
                  title="No donations yet"
                  description="Share your campaign link with friends, family and community groups to receive your first donation."
                  action={
                    <Link to="/dashboard/campaigns/new" className="btn-primary">
                      <Plus className="h-4 w-4" /> New Campaign
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y divide-ivory-300">
                  {completed.slice(0, 8).map((d) => (
                    <div key={d.id} className="flex items-center gap-4 py-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                        {d.is_anonymous ? '?' : d.donor_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-charcoal-500">
                          {d.is_anonymous ? 'Anonymous' : d.donor_name}
                        </p>
                        <p className="truncate text-xs text-charcoal-300">
                          {d.campaigns?.title} · {timeAgo(d.created_at)}
                        </p>
                      </div>
                      <span className="font-serif font-semibold text-emerald-600">{formatMoney(Number(d.amount))}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {/* Verification */}
            <div className="card p-6">
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-5 w-5 text-emerald-500" />
                <h2 className="font-serif text-lg font-semibold text-midnight-700">Verification</h2>
              </div>
              <p className="mt-2 text-sm text-charcoal-400">
                Status: <StatusBadge status={profile?.verification_status === 'approved' ? 'approved' : 'pending_review'} />
                <span className="ml-2 capitalize">{profile?.verification_status ?? 'unverified'}</span>
              </p>
              {submissions && submissions[0]?.admin_note && (
                <p className="mt-2 rounded-lg bg-gold-50 p-3 text-xs text-gold-700">{submissions[0].admin_note}</p>
              )}
              <Link to="/dashboard/verification" className="btn-secondary mt-4 w-full !py-2 text-sm">
                {profile?.verification_status === 'approved' ? 'View submission' : 'Get verified'} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Notifications */}
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-emerald-500" />
                  <h2 className="font-serif text-lg font-semibold text-midnight-700">Notifications</h2>
                </div>
                <Link to="/dashboard/notifications" className="text-sm font-medium text-emerald-600 hover:underline">
                  All
                </Link>
              </div>
              <div className="mt-3 space-y-3">
                {(notifications ?? []).length === 0 ? (
                  <p className="text-sm text-charcoal-300">No notifications yet.</p>
                ) : (
                  notifications!.map((n) => (
                    <div key={n.id} className="flex gap-2.5">
                      {!n.is_read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />}
                      <div className={n.is_read ? 'pl-4' : ''}>
                        <p className="text-sm font-medium text-charcoal-500">{n.title}</p>
                        <p className="line-clamp-2 text-xs text-charcoal-300">{n.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Campaigns mini list */}
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-midnight-700">My campaigns</h2>
            <Link to="/dashboard/campaigns" className="text-sm font-medium text-emerald-600 hover:underline">
              Manage
            </Link>
          </div>
          {p1 ? (
            <TableSkeleton rows={3} cols={4} />
          ) : (campaigns ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-charcoal-300">
              You haven't created a campaign yet.{' '}
              <Link to="/dashboard/campaigns/new" className="text-emerald-600">
                Start your first one
              </Link>
              .
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {campaigns!.slice(0, 6).map((c) => (
                <div key={c.id} className="rounded-xl border border-ivory-300 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-serif text-sm font-semibold text-midnight-700">{c.title}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-1 text-xs text-charcoal-300">
                    {(c as unknown as { campaign_categories?: { name: string } | null }).campaign_categories?.name ?? '—'} · target {formatMoneyShort(Number(c.target_amount))}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
