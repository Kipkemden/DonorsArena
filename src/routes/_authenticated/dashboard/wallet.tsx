import { createFileRoute, Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { useAuth } from '@/lib/auth';
import { formatMoney, formatDate, classnames } from '@/lib/utils';
import type { Donation, Withdrawal } from '@/lib/types';
import { Wallet, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/wallet')({
  head: () => ({ meta: [{ title: 'Wallet — Donors Arena' }, { name: 'description', content: 'Your fundraising wallet and transaction history.' }] }),
  component: WalletPage,
});

type DonationRow = Donation & { campaigns: { id: string; title: string } | null };
type WithdrawalRow = Withdrawal & { campaigns: { title: string } | null };

function WalletPage() {
  const { user } = useAuth();

  const { data: donations, isPending: donationsPending } = useQuery({
    queryKey: ['organiser-donations-all', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('donations')
        .select('*, campaigns!inner(id, title, organiser_id)')
        .eq('campaigns.organiser_id', user!.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as DonationRow[];
    },
  });

  const { data: withdrawals, isPending: withdrawalsPending } = useQuery({
    queryKey: ['my-withdrawals', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('withdrawals')
        .select('*, campaigns(title)')
        .eq('organiser_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as WithdrawalRow[];
    },
  });

  const totalRaised = useMemo(
    () => (donations ?? []).reduce((s, d) => s + Number(d.amount), 0),
    [donations]
  );
  const paidWithdrawals = useMemo(
    () => (withdrawals ?? []).filter((w) => w.status === 'paid'),
    [withdrawals]
  );
  const totalWithdrawn = useMemo(
    () => paidWithdrawals.reduce((s, w) => s + Number(w.net_amount), 0),
    [paidWithdrawals]
  );
  const feesPaid = useMemo(
    () => paidWithdrawals.reduce((s, w) => s + Number(w.fee_amount), 0),
    [paidWithdrawals]
  );
  const committed = useMemo(
    () =>
      (withdrawals ?? [])
        .filter((w) => !['rejected', 'failed'].includes(w.status))
        .reduce((s, w) => s + Number(w.gross_amount), 0),
    [withdrawals]
  );
  const availableBalance = Math.max(0, totalRaised - committed);

  // Combined transaction history, sorted by date descending
  const transactions = useMemo(() => {
    const donationRows = (donations ?? []).map((d) => ({
      id: `d-${d.id}`,
      date: d.created_at,
      type: 'donation' as const,
      description: `Donation from ${d.is_anonymous ? 'Anonymous' : d.donor_name}${d.campaigns?.title ? ` · ${d.campaigns.title}` : ''}`,
      amount: Number(d.amount),
    }));
    const withdrawalRows = (withdrawals ?? []).map((w) => ({
      id: `w-${w.id}`,
      date: w.created_at,
      type: 'withdrawal' as const,
      description: `Withdrawal${w.campaigns?.title ? ` from ${w.campaigns.title}` : ''} (${w.status})`,
      amount: -Number(w.net_amount),
    }));
    return [...donationRows, ...withdrawalRows].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [donations, withdrawals]);

  const isPending = donationsPending || withdrawalsPending;

  return (
    <DashboardShell
      title="Wallet"
      action={
        <Link to="/dashboard/withdrawals" className="btn-primary !px-4 !py-2 text-sm">
          <ArrowUpRight className="h-4 w-4" /> Request Withdrawal
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total raised', value: formatMoney(totalRaised), color: 'text-emerald-600' },
            { label: 'Available balance', value: formatMoney(availableBalance), color: 'text-midnight-700' },
            { label: 'Total withdrawn', value: formatMoney(totalWithdrawn), color: 'text-charcoal-500' },
            { label: 'Fees paid', value: formatMoney(feesPaid), color: 'text-charcoal-400' },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">{s.label}</p>
              <p className={classnames('mt-1 font-serif text-2xl font-semibold', s.color)}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Transaction history */}
        <div>
          <h3 className="mb-3 font-serif text-base font-semibold text-midnight-700">Transaction History</h3>
          {isPending ? (
            <TableSkeleton rows={6} cols={4} />
          ) : transactions.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No transactions yet"
              description="Donations received and withdrawals made will appear here."
            />
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-3xl text-left text-sm">
                <thead>
                  <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-300">
                  {transactions.map((t) => (
                    <tr key={t.id} className="text-charcoal-400">
                      <td className="px-5 py-3 text-xs">{formatDate(t.date)}</td>
                      <td className="px-5 py-3">
                        <span
                          className={classnames(
                            'inline-flex items-center gap-1 badge',
                            t.type === 'donation'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-red-100 text-red-600'
                          )}
                        >
                          {t.type === 'donation' ? (
                            <ArrowDownLeft className="h-3 w-3" />
                          ) : (
                            <ArrowUpRight className="h-3 w-3" />
                          )}
                          {t.type === 'donation' ? 'Donation' : 'Withdrawal'}
                        </span>
                      </td>
                      <td className="px-5 py-3">{t.description}</td>
                      <td
                        className={classnames(
                          'px-5 py-3 text-right font-serif font-semibold',
                          t.amount >= 0 ? 'text-emerald-600' : 'text-red-500'
                        )}
                      >
                        {t.amount >= 0 ? '+' : ''}
                        {formatMoney(Math.abs(t.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
