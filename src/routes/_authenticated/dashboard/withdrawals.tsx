import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { WithdrawalStatusBadge, EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatMoney, formatDate, generateReference, classnames } from '@/lib/utils';
import type { Campaign, Withdrawal, PlatformSettings } from '@/lib/types';
import { Banknote, Plus } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/withdrawals')({
  head: () => ({ meta: [{ title: 'Withdrawals — Donors Arena' }, { name: 'description', content: 'Request and track fund withdrawals.' }] }),
  component: WithdrawalsPage,
});

function WithdrawalsPage() {
  const { user } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [requestOpen, setRequestOpen] = useState(false);

  const { data: withdrawals, isPending } = useQuery({
    queryKey: ['my-withdrawals', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('withdrawals')
        .select('*, campaigns(title)')
        .eq('organiser_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as (Withdrawal & { campaigns: { title: string } | null })[];
    },
  });

  const { data: campaigns } = useQuery({
    queryKey: ['my-campaigns', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('organiser_id', user!.id)
        .eq('status', 'approved');
      if (error) throw error;
      return data as Campaign[];
    },
  });

  const { data: donations } = useQuery({
    queryKey: ['organiser-donations-total', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('donations')
        .select('campaign_id, amount, campaigns!inner(organiser_id)')
        .eq('campaigns.organiser_id', user!.id)
        .eq('status', 'completed');
      if (error) throw error;
      return data as { campaign_id: string; amount: string | number }[];
    },
  });

  const { data: settings } = useQuery({
    queryKey: ['platform-settings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('platform_settings').select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data as PlatformSettings | null;
    },
  });

  const raised = (donations ?? []).reduce((s, d) => s + Number(d.amount), 0);
  const committed = (withdrawals ?? [])
    .filter((w) => !['rejected', 'failed'].includes(w.status))
    .reduce((s, w) => s + Number(w.gross_amount), 0);
  const available = Math.max(0, raised - committed);
  const rate = Number(settings?.withdrawal_fee_rate ?? 0.1);

  return (
    <DashboardShell
      title="Withdrawals"
      action={
        <button className="btn-primary !px-4 !py-2 text-sm" onClick={() => setRequestOpen(true)}>
          <Plus className="h-4 w-4" /> Request Withdrawal
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">Available to withdraw</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-emerald-600">{formatMoney(available)}</p>
          </div>
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">Withdrawal fee</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-midnight-700">{(rate * 100).toFixed(0)}%</p>
            <p className="text-xs text-charcoal-300">deducted from each approved withdrawal</p>
          </div>
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">Min / max per request</p>
            <p className="mt-1 font-serif text-xl font-semibold text-midnight-700">
              {formatMoney(Number(settings?.min_withdrawal ?? 1000))} – {formatMoney(Number(settings?.max_withdrawal ?? 1000000))}
            </p>
          </div>
        </div>

        {isPending ? (
          <TableSkeleton rows={5} cols={6} />
        ) : (withdrawals ?? []).length === 0 ? (
          <EmptyState
            icon={Banknote}
            title="No withdrawals yet"
            description="Once your campaign receives donations, request a withdrawal and our team will review it within 1–3 working days."
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-3xl text-left text-sm">
              <thead>
                <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Campaign</th>
                  <th className="px-5 py-3">Gross</th>
                  <th className="px-5 py-3">Fee</th>
                  <th className="px-5 py-3">Net</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Requested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-300">
                {withdrawals!.map((w) => (
                  <tr key={w.id} className="text-charcoal-400">
                    <td className="px-5 py-3 font-mono text-xs">{w.reference}</td>
                    <td className="px-5 py-3">{w.campaigns?.title ?? '—'}</td>
                    <td className="px-5 py-3">{formatMoney(Number(w.gross_amount))}</td>
                    <td className="px-5 py-3 text-red-500">−{formatMoney(Number(w.fee_amount))}</td>
                    <td className="px-5 py-3 font-semibold text-emerald-600">{formatMoney(Number(w.net_amount))}</td>
                    <td className="px-5 py-3"><WithdrawalStatusBadge status={w.status} /></td>
                    <td className="px-5 py-3 text-xs">{formatDate(w.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {(withdrawals ?? []).some((w) => w.admin_note) && (
          <div className="card p-5">
            <h3 className="font-serif font-semibold text-midnight-700">Admin notes</h3>
            <ul className="mt-2 space-y-1 text-sm text-charcoal-400">
              {withdrawals!.filter((w) => w.admin_note).map((w) => (
                <li key={w.id}>• <span className="font-mono text-xs">{w.reference}</span>: {w.admin_note}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {requestOpen && (
        <RequestWithdrawalModal
          campaigns={campaigns ?? []}
          donations={donations ?? []}
          withdrawals={withdrawals ?? []}
          rate={rate}
          min={Number(settings?.min_withdrawal ?? 1000)}
          max={Number(settings?.max_withdrawal ?? 1000000)}
          onClose={() => setRequestOpen(false)}
          onRequested={() => {
            setRequestOpen(false);
            queryClient.invalidateQueries({ queryKey: ['my-withdrawals'] });
            show('Withdrawal request submitted for review', 'success');
          }}
        />
      )}
    </DashboardShell>
  );
}

function RequestWithdrawalModal({
  campaigns,
  donations,
  withdrawals,
  rate,
  min,
  max,
  onClose,
  onRequested,
}: {
  campaigns: Campaign[];
  donations: { campaign_id: string; amount: string | number }[];
  withdrawals: Withdrawal[];
  rate: number;
  min: number;
  max: number;
  onClose: () => void;
  onRequested: () => void;
}) {
  const { user } = useAuth();
  const { show } = useToast();
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? '');
  const [amount, setAmount] = useState('');
  const [destination, setDestination] = useState('');
  const [busy, setBusy] = useState(false);

  const raisedFor = (cid: string) => donations.filter((d) => d.campaign_id === cid).reduce((s, d) => s + Number(d.amount), 0);
  const committedFor = (cid: string) =>
    withdrawals.filter((w) => w.campaign_id === cid && !['rejected', 'failed'].includes(w.status)).reduce((s, w) => s + Number(w.gross_amount), 0);
  const selected = campaigns.find((c) => c.id === campaignId);
  const available = selected ? Math.max(0, raisedFor(selected.id) - committedFor(selected.id)) : 0;
  const gross = Number(amount) || 0;
  const fee = Math.round(gross * rate);
  const net = gross - fee;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) {
      show('Choose a campaign', 'error');
      return;
    }
    if (gross < min || gross > max) {
      show(`Amount must be between ${formatMoney(min)} and ${formatMoney(max)}`, 'error');
      return;
    }
    if (gross > available) {
      show(`Available balance for this campaign is ${formatMoney(available)}`, 'error');
      return;
    }
    if (!destination.trim()) {
      show('Add your M-Pesa or bank destination', 'error');
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('withdrawals').insert({
      organiser_id: user!.id,
      campaign_id: selected.id,
      gross_amount: gross,
      fee_amount: fee,
      net_amount: net,
      fee_rate: rate,
      payment_destination: destination.trim(),
      reference: generateReference('WD'),
      status: 'pending',
    });
    setBusy(false);
    if (error) {
      show(error.message, 'error');
      return;
    }
    onRequested();
  }

  return (
    <Modal open onClose={onClose} title="Request withdrawal">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Campaign</label>
          <select className="input" value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
            {campaigns.length === 0 && <option value="">No approved campaigns</option>}
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          {selected && (
            <p className="mt-1 text-xs text-charcoal-300">
              Available for this campaign: <span className="font-semibold text-emerald-600">{formatMoney(available)}</span>
            </p>
          )}
        </div>
        <div>
          <label className="label">Amount (KES)</label>
          <input className="input" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </div>
        <div>
          <label className="label">Payment destination (M-Pesa number or bank account)</label>
          <input className="input" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. 0712 345 678 — Mary Wanjiku" required />
        </div>
        <div className={classnames('rounded-lg bg-ivory-100 p-4 text-sm')}>
          <p className="flex justify-between"><span className="text-charcoal-300">Gross</span><span className="font-medium text-charcoal-500">{formatMoney(gross)}</span></p>
          <p className="flex justify-between"><span className="text-charcoal-300">Platform fee ({(rate * 100).toFixed(0)}%)</span><span className="text-red-500">−{formatMoney(fee)}</span></p>
          <p className="mt-1 flex justify-between border-t border-ivory-300 pt-1"><span className="font-medium text-charcoal-500">You receive</span><span className="font-serif text-lg font-semibold text-emerald-600">{formatMoney(net)}</span></p>
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || campaigns.length === 0}>{busy ? 'Submitting…' : 'Submit request'}</button>
        </div>
      </form>
    </Modal>
  );
}
