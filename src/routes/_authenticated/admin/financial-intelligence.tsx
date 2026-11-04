import { createFileRoute } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useAuth } from '@/lib/auth';
import { formatMoney, formatDate, downloadCsv, classnames, initials } from '@/lib/utils';
import type { Profile } from '@/lib/types';
import { Search, Download } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/admin/financial-intelligence')({
  head: () => ({
    meta: [
      { title: 'Financial Intelligence — Donors Arena' },
      { name: 'description', content: 'Per-user financial summary across campaigns and withdrawals.' },
    ],
  }),
  component: FinancialIntelligencePage,
});

type DonationRow = {
  campaign_id: string;
  amount: number;
  status: string;
  campaigns: { organiser_id: string } | null;
};

type WithdrawalRow = {
  organiser_id: string;
  gross_amount: number;
  fee_amount: number;
  net_amount: number;
  status: string;
};

type CampaignsCountRow = {
  organiser_id: string;
};

type UserSummary = {
  profile: Profile;
  totalRaised: number;
  totalWithdrawn: number;
  feesPaid: number;
  availableBalance: number;
  campaignsCount: number;
};

type CampaignDetail = {
  id: string;
  title: string;
  raised: number;
};

function FinancialIntelligencePage() {
  const { role, loading } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const { data: profiles, isPending: profilesPending } = useQuery({
    queryKey: ['fi-profiles'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Profile[];
    },
  });

  const { data: donations, isPending: donationsPending } = useQuery({
    queryKey: ['fi-donations'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('donations')
        .select('campaign_id, amount, status, campaigns!inner(organiser_id)')
        .eq('status', 'completed');
      if (error) throw error;
      return data as unknown as DonationRow[];
    },
  });

  const { data: withdrawals, isPending: withdrawalsPending } = useQuery({
    queryKey: ['fi-withdrawals'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('withdrawals')
        .select('organiser_id, gross_amount, fee_amount, net_amount, status');
      if (error) throw error;
      return data as WithdrawalRow[];
    },
  });

  const { data: campaignsCount, isPending: campaignsPending } = useQuery({
    queryKey: ['fi-campaigns-count'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('organiser_id');
      if (error) throw error;
      return data as CampaignsCountRow[];
    },
  });

  // Per-organiser campaign details (loaded on demand when a user is selected)
  const { data: selectedCampaigns, isPending: selectedCampaignsPending } = useQuery({
    queryKey: ['fi-selected-campaigns', selectedUserId],
    enabled: role === 'admin' && !!selectedUserId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('id, title')
        .eq('organiser_id', selectedUserId!);
      if (error) throw error;
      return data as { id: string; title: string }[];
    },
  });

  const { data: selectedDonations } = useQuery({
    queryKey: ['fi-selected-donations', selectedUserId],
    enabled: role === 'admin' && !!selectedUserId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('donations')
        .select('campaign_id, amount, status, campaigns!inner(organiser_id)')
        .eq('status', 'completed')
        .eq('campaigns.organiser_id', selectedUserId!);
      if (error) throw error;
      return data as unknown as DonationRow[];
    },
  });

  const isPending = profilesPending || donationsPending || withdrawalsPending || campaignsPending;

  const summaries: UserSummary[] = useMemo(() => {
    if (!profiles || !donations || !withdrawals || !campaignsCount) return [];

    // Build donation totals keyed by organiser_id
    const raisedByOrganiser = new Map<string, number>();
    for (const d of donations) {
      const orgId = (d.campaigns as { organiser_id: string } | null)?.organiser_id;
      if (!orgId) continue;
      raisedByOrganiser.set(orgId, (raisedByOrganiser.get(orgId) ?? 0) + Number(d.amount));
    }

    // Build withdrawal aggregates keyed by organiser_id
    const withdrawnByOrganiser = new Map<string, number>();
    const feesbyOrganiser = new Map<string, number>();
    const grossCommittedByOrganiser = new Map<string, number>();
    for (const w of withdrawals) {
      if (w.status === 'paid') {
        withdrawnByOrganiser.set(w.organiser_id, (withdrawnByOrganiser.get(w.organiser_id) ?? 0) + Number(w.net_amount));
        feesbyOrganiser.set(w.organiser_id, (feesbyOrganiser.get(w.organiser_id) ?? 0) + Number(w.fee_amount));
      }
      // Committed = any non-rejected/failed withdrawal reduces available balance
      if (!['rejected', 'failed'].includes(w.status)) {
        grossCommittedByOrganiser.set(w.organiser_id, (grossCommittedByOrganiser.get(w.organiser_id) ?? 0) + Number(w.gross_amount));
      }
    }

    // Build campaign counts keyed by organiser_id
    const countByOrganiser = new Map<string, number>();
    for (const c of campaignsCount) {
      countByOrganiser.set(c.organiser_id, (countByOrganiser.get(c.organiser_id) ?? 0) + 1);
    }

    return profiles.map((p) => {
      const totalRaised = raisedByOrganiser.get(p.id) ?? 0;
      const totalWithdrawn = withdrawnByOrganiser.get(p.id) ?? 0;
      const feesPaid = feesbyOrganiser.get(p.id) ?? 0;
      const grossCommitted = grossCommittedByOrganiser.get(p.id) ?? 0;
      const availableBalance = totalRaised - grossCommitted;
      const campaignsCountVal = countByOrganiser.get(p.id) ?? 0;

      return {
        profile: p,
        totalRaised,
        totalWithdrawn,
        feesPaid,
        availableBalance,
        campaignsCount: campaignsCountVal,
      };
    });
  }, [profiles, donations, withdrawals, campaignsCount]);

  const campaignBreakdown: CampaignDetail[] = useMemo(() => {
    if (!selectedCampaigns || !selectedDonations) return [];
    const raisedByCampaign = new Map<string, number>();
    for (const d of selectedDonations) {
      raisedByCampaign.set(d.campaign_id, (raisedByCampaign.get(d.campaign_id) ?? 0) + Number(d.amount));
    }
    return selectedCampaigns.map((c) => ({
      id: c.id,
      title: c.title,
      raised: raisedByCampaign.get(c.id) ?? 0,
    }));
  }, [selectedCampaigns, selectedDonations]);

  const filtered = useMemo(() => {
    const needle = search.toLowerCase();
    if (!needle) return summaries;
    return summaries.filter(
      (s) =>
        s.profile.full_name.toLowerCase().includes(needle) ||
        s.profile.email.toLowerCase().includes(needle)
    );
  }, [summaries, search]);

  const selectedProfile = selectedUserId ? profiles?.find((p) => p.id === selectedUserId) ?? null : null;

  if (loading) {
    return (
      <AdminShell title="Financial Intelligence">
        <TableSkeleton rows={8} cols={8} />
      </AdminShell>
    );
  }
  if (role !== 'admin') {
    return (
      <AdminShell title="Financial Intelligence">
        <NotAuthorised />
      </AdminShell>
    );
  }

  return (
    <AdminShell
      title="Financial Intelligence"
      action={
        <button
          className="btn-secondary !px-4 !py-2 text-sm"
          onClick={() =>
            downloadCsv('financial-intelligence.csv', [
              ['Name', 'Email', 'Account Type', 'Campaigns', 'Total Raised', 'Total Withdrawn', 'Fees Paid', 'Available Balance'],
              ...filtered.map((s) => [
                s.profile.full_name,
                s.profile.email,
                s.profile.account_type,
                s.campaignsCount,
                s.totalRaised,
                s.totalWithdrawn,
                s.feesPaid,
                s.availableBalance,
              ]),
            ])
          }
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      }
    >
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-300" />
        <input
          className="input pl-10"
          placeholder="Search name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isPending ? (
        <TableSkeleton rows={8} cols={8} />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-4xl text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3 text-right">Campaigns</th>
                <th className="px-5 py-3 text-right">Total Raised</th>
                <th className="px-5 py-3 text-right">Withdrawn</th>
                <th className="px-5 py-3 text-right">Fees Paid</th>
                <th className="px-5 py-3 text-right">Available</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-sm text-charcoal-300">
                    No users found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr
                    key={s.profile.id}
                    className="cursor-pointer text-charcoal-400 hover:bg-ivory-50"
                    onClick={() => setSelectedUserId(s.profile.id)}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                          {initials(s.profile.full_name)}
                        </div>
                        <span className="font-medium text-charcoal-500">{s.profile.full_name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs text-charcoal-300">{s.profile.email}</td>
                    <td className="px-5 py-3">
                      <span className={classnames('badge capitalize', 'bg-ivory-200 text-charcoal-500')}>
                        {s.profile.account_type}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">{s.campaignsCount}</td>
                    <td className="px-5 py-3 text-right font-medium text-emerald-600">
                      {formatMoney(s.totalRaised)}
                    </td>
                    <td className="px-5 py-3 text-right">{formatMoney(s.totalWithdrawn)}</td>
                    <td className="px-5 py-3 text-right text-red-500">{formatMoney(s.feesPaid)}</td>
                    <td className={classnames('px-5 py-3 text-right font-semibold', s.availableBalance < 0 ? 'text-red-500' : 'text-charcoal-500')}>
                      {formatMoney(s.availableBalance)}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        className="badge border border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200"
                        onClick={(e) => { e.stopPropagation(); setSelectedUserId(s.profile.id); }}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!selectedUserId}
        onClose={() => setSelectedUserId(null)}
        title={selectedProfile ? `${selectedProfile.full_name} — Campaign Breakdown` : 'Campaign Breakdown'}
      >
        {selectedCampaignsPending ? (
          <TableSkeleton rows={4} cols={2} />
        ) : campaignBreakdown.length === 0 ? (
          <p className="text-sm text-charcoal-300">No campaigns found for this organiser.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                  <th className="pb-2 pr-4">Campaign</th>
                  <th className="pb-2 text-right">Raised</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-200">
                {campaignBreakdown.map((c) => (
                  <tr key={c.id} className="text-charcoal-400">
                    <td className="py-2 pr-4">{c.title}</td>
                    <td className="py-2 text-right font-medium text-emerald-600">{formatMoney(c.raised)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-ivory-400 font-semibold text-charcoal-500">
                  <td className="py-2 pr-4">Total</td>
                  <td className="py-2 text-right text-emerald-600">
                    {formatMoney(campaignBreakdown.reduce((sum, c) => sum + c.raised, 0))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-4 flex justify-end">
          <button className="btn-secondary" onClick={() => setSelectedUserId(null)}>
            Close
          </button>
        </div>
      </Modal>
    </AdminShell>
  );
}
