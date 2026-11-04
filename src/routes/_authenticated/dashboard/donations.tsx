import { createFileRoute } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { DonationStatusBadge, EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { useAuth } from '@/lib/auth';
import { formatMoney, formatDateTime, downloadCsv, classnames } from '@/lib/utils';
import type { Donation } from '@/lib/types';
import { Download, HeartHandshake } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/donations')({
  head: () => ({ meta: [{ title: 'Donations — Donors Arena' }, { name: 'description', content: 'Donations received across your campaigns.' }] }),
  component: DonationsPage,
});

function DonationsPage() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState('all');
  const [campaignFilter, setCampaignFilter] = useState('all');

  const { data: donations, isPending } = useQuery({
    queryKey: ['organiser-donations-all', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('donations')
        .select('*, campaigns!inner(id, title, organiser_id)')
        .eq('campaigns.organiser_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as (Donation & { campaigns: { id: string; title: string } })[];
    },
  });

  const filtered = useMemo(() => {
    let list = donations ?? [];
    if (statusFilter !== 'all') list = list.filter((d) => d.status === statusFilter);
    if (campaignFilter !== 'all') list = list.filter((d) => d.campaigns.id === campaignFilter);
    return list;
  }, [donations, statusFilter, campaignFilter]);

  const completed = (donations ?? []).filter((d) => d.status === 'completed');
  const total = completed.reduce((s, d) => s + Number(d.amount), 0);
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const thisMonth = completed
    .filter((d) => new Date(d.created_at) >= monthStart)
    .reduce((s, d) => s + Number(d.amount), 0);

  function exportCsv() {
    downloadCsv('donations.csv', [
      ['Date', 'Donor', 'Campaign', 'Amount (KES)', 'Method', 'Status', 'Reference'],
      ...filtered.map((d) => [
        formatDateTime(d.created_at),
        d.is_anonymous ? 'Anonymous' : d.donor_name,
        d.campaigns?.title ?? '',
        Number(d.amount),
        d.payment_method,
        d.status,
        d.payment_reference,
      ]),
    ]);
  }

  return (
    <DashboardShell title="Donations">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Total received', value: formatMoney(total) },
            { label: 'This month', value: formatMoney(thisMonth) },
            { label: 'Completed donations', value: String(completed.length) },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">{s.label}</p>
              <p className="mt-1 font-serif text-xl font-semibold text-midnight-700">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {['all', 'completed', 'pending', 'failed', 'refunded'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={classnames(
                  'badge capitalize',
                  statusFilter === s ? 'bg-emerald-500 text-white' : 'border border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200'
                )}
              >
                {s}
              </button>
            ))}
          </div>
          <select className="input w-56" value={campaignFilter} onChange={(e) => setCampaignFilter(e.target.value)}>
            <option value="all">All campaigns</option>
            {[...new Map((donations ?? []).map((d) => [d.campaigns.id, d.campaigns.title])).entries()].map(([id, title]) => (
              <option key={id} value={id}>{title}</option>
            ))}
          </select>
          <button className="btn-secondary !px-4 !py-2 text-sm" onClick={exportCsv}>
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>

        {isPending ? (
          <TableSkeleton rows={8} cols={5} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={HeartHandshake}
            title="No donations to show"
            description="Donations to your campaigns will appear here as they come in."
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-3xl text-left text-sm">
              <thead>
                <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Donor</th>
                  <th className="px-5 py-3">Campaign</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Method</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-300">
                {filtered.map((d) => (
                  <tr key={d.id} className="text-charcoal-400">
                    <td className="px-5 py-3 text-xs">{formatDateTime(d.created_at)}</td>
                    <td className="px-5 py-3 font-medium text-charcoal-500">
                      {d.is_anonymous ? 'Anonymous' : d.donor_name}
                      {d.comment && <span className="block text-xs text-charcoal-300">“{d.comment}”</span>}
                    </td>
                    <td className="px-5 py-3">{d.campaigns?.title}</td>
                    <td className="px-5 py-3 font-serif font-semibold text-midnight-700">{formatMoney(Number(d.amount))}</td>
                    <td className="px-5 py-3 capitalize">{d.payment_method.replace('_', ' ')}</td>
                    <td className="px-5 py-3"><DonationStatusBadge status={d.status} /></td>
                    <td className="px-5 py-3 font-mono text-xs">{d.payment_reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
