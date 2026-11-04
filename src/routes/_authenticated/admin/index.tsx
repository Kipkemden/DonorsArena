import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { useAuth } from '@/lib/auth';
import { formatMoney, formatMoneyShort, timeAgo } from '@/lib/utils';
import type { Campaign, Withdrawal, Report, VerificationSubmission, Donation } from '@/lib/types';
import { Megaphone, BadgeCheck, Banknote, Flag, ArrowRight } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/admin/')({
  head: () => ({ meta: [{ title: 'Admin — Donors Arena' }, { name: 'description', content: 'Donors Arena admin console overview.' }] }),
  component: AdminHome,
});

function AdminHome() {
  const { role, loading } = useAuth();

  const { data: campaigns } = useQuery({
    queryKey: ['admin-campaigns'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase.from('campaigns').select('*');
      if (error) throw error;
      return data as Campaign[];
    },
  });
  const { data: verifications } = useQuery({
    queryKey: ['admin-verifications'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase.from('verification_submissions').select('*');
      if (error) throw error;
      return data as VerificationSubmission[];
    },
  });
  const { data: withdrawals } = useQuery({
    queryKey: ['admin-withdrawals'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase.from('withdrawals').select('*');
      if (error) throw error;
      return data as Withdrawal[];
    },
  });
  const { data: reports } = useQuery({
    queryKey: ['admin-reports'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase.from('reports').select('*');
      if (error) throw error;
      return data as Report[];
    },
  });
  const { data: donations } = useQuery({
    queryKey: ['admin-donations'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase.from('donations').select('*');
      if (error) throw error;
      return data as Donation[];
    },
  });

  if (loading) {
    return (
      <AdminShell title="Overview">
        <div className="h-64 animate-pulse rounded-xl bg-ivory-300" />
      </AdminShell>
    );
  }
  if (role !== 'admin') {
    return (
      <AdminShell title="Overview">
        <NotAuthorised />
      </AdminShell>
    );
  }

  const completed = (donations ?? []).filter((d) => d.status === 'completed');
  const totalRaised = completed.reduce((s, d) => s + Number(d.amount), 0);
  const pendingCampaigns = (campaigns ?? []).filter((c) => c.status === 'pending_review');
  const pendingVerifications = (verifications ?? []).filter((v) => v.status === 'pending');
  const pendingWithdrawals = (withdrawals ?? []).filter((w) => w.status === 'pending');
  const openReports = (reports ?? []).filter((r) => r.status === 'pending');

  return (
    <AdminShell title="Overview">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: Megaphone, label: 'Campaigns to review', value: pendingCampaigns.length, to: '/admin/campaigns' },
            { icon: BadgeCheck, label: 'Verifications pending', value: pendingVerifications.length, to: '/admin/verification' },
            { icon: Banknote, label: 'Withdrawals pending', value: pendingWithdrawals.length, to: '/admin/withdrawals' },
            { icon: Flag, label: 'Open reports', value: openReports.length, to: '/admin/reports' },
          ].map((s) => (
            <Link key={s.to} to={s.to} className="card group p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-serif text-2xl font-semibold text-midnight-700">{s.value}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">{s.label}</p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 text-charcoal-300 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Total raised (completed)', value: formatMoneyShort(totalRaised) },
            { label: 'Completed donations', value: String(completed.length) },
            { label: 'Live campaigns', value: String((campaigns ?? []).filter((c) => c.status === 'approved').length) },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">{s.label}</p>
              <p className="mt-1 font-serif text-xl font-semibold text-midnight-700">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <QueueCard title="Latest campaign submissions" items={pendingCampaigns.slice(0, 5)} to="/admin/campaigns"
            render={(c) => ({ title: c.title, meta: `submitted ${timeAgo(c.created_at)}` })} />
          <QueueCard title="Latest withdrawal requests" items={pendingWithdrawals.slice(0, 5)} to="/admin/withdrawals"
            render={(w) => ({ title: w.reference, meta: `${formatMoney(Number(w.gross_amount))} · ${timeAgo(w.created_at)}` })} />
          <QueueCard title="Latest reports" items={openReports.slice(0, 5)} to="/admin/reports"
            render={(r) => ({ title: r.reason, meta: `${timeAgo(r.created_at)}` })} />
        </div>
      </div>
    </AdminShell>
  );
}

function QueueCard<T extends { id: string }>({ title, items, to, render }: {
  title: string;
  items: T[];
  to: string;
  render: (item: T) => { title: string; meta: string };
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-semibold text-midnight-700">{title}</h2>
        <Link to={to as never} className="text-sm font-medium text-emerald-600 hover:underline">Review</Link>
      </div>
      <div className="mt-3 space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-charcoal-300">Nothing waiting — all clear.</p>
        ) : (
          items.map((item) => {
            const r = render(item);
            return (
              <div key={item.id} className="rounded-lg bg-ivory-100 px-3 py-2">
                <p className="truncate text-sm font-medium text-charcoal-500">{r.title}</p>
                <p className="text-xs text-charcoal-300">{r.meta}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
