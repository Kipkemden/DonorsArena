import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { WithdrawalStatusBadge } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatMoney, formatDateTime, classnames } from '@/lib/utils';
import type { Withdrawal } from '@/lib/types';

export const Route = createFileRoute('/_authenticated/admin/withdrawals')({
  head: () => ({ meta: [{ title: 'Admin Withdrawals — Donors Arena' }, { name: 'description', content: 'Review and process organiser withdrawal requests.' }] }),
  component: AdminWithdrawalsPage,
});

type Row = Withdrawal & {
  campaigns: { title: string } | null;
  profiles: { full_name: string } | null;
};

function AdminWithdrawalsPage() {
  const { user, role, loading } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all');
  const [payoutTarget, setPayoutTarget] = useState<Row | null>(null);
  const [payoutRef, setPayoutRef] = useState('');
  const [rejectTarget, setRejectTarget] = useState<Row | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const { data: rows, isPending } = useQuery({
    queryKey: ['admin-withdrawals'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('withdrawals')
        .select('*, campaigns(title), profiles(full_name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Row[];
    },
  });

  if (loading) {
    return <AdminShell title="Withdrawals"><TableSkeleton rows={6} cols={6} /></AdminShell>;
  }
  if (role !== 'admin') {
    return <AdminShell title="Withdrawals"><NotAuthorised /></AdminShell>;
  }

  const filtered = (rows ?? []).filter((r) => filter === 'all' || r.status === filter);

  async function update(
    row: Row,
    patch: { status?: string; admin_note?: string | null; payout_reference?: string | null; processed_at?: string | null },
    notifyType?: string,
    notifyTitle?: string,
    notifyMsg?: string,
  ) {
    const { error } = await supabase.from('withdrawals').update(patch).eq('id', row.id);
    if (error) {
      show(error.message, 'error');
      return;
    }
    if (notifyType && row.profiles) {
      await supabase.from('notifications').insert({
        user_id: row.organiser_id,
        type: notifyType,
        title: notifyTitle ?? 'Withdrawal update',
        message: notifyMsg ?? `Your withdrawal ${row.reference} was updated.`,
        link: '/dashboard/withdrawals',
      });
    }
    await supabase.from('audit_logs').insert({
      admin_id: user!.id,
      action: `withdrawal.${patch.status ?? 'updated'}`,
      entity_type: 'withdrawal',
      entity_id: row.id,
      new_value: patch as never,
    });
    queryClient.invalidateQueries({ queryKey: ['admin-withdrawals'] });
    show('Withdrawal updated', 'success');
  }

  return (
    <AdminShell title="Withdrawals">
      <div className="flex flex-wrap gap-2">
        {['all', 'pending', 'under_review', 'approved', 'processing', 'paid', 'rejected', 'failed'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={classnames(
              'badge capitalize',
              filter === s ? 'bg-midnight-700 text-white' : 'border border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200'
            )}
          >
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {isPending ? (
        <TableSkeleton rows={6} cols={6} />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-4xl text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Organiser</th>
                <th className="px-5 py-3">Campaign</th>
                <th className="px-5 py-3">Gross / Fee / Net</th>
                <th className="px-5 py-3">Destination</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Requested</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-300">
              {filtered.map((w) => (
                <tr key={w.id} className="text-charcoal-400">
                  <td className="px-5 py-3 font-mono text-xs">{w.reference}</td>
                  <td className="px-5 py-3">{w.profiles?.full_name ?? '—'}</td>
                  <td className="px-5 py-3">{w.campaigns?.title ?? '—'}</td>
                  <td className="px-5 py-3">
                    {formatMoney(Number(w.gross_amount))} / <span className="text-red-500">−{formatMoney(Number(w.fee_amount))}</span> /{' '}
                    <span className="font-semibold text-emerald-600">{formatMoney(Number(w.net_amount))}</span>
                  </td>
                  <td className="px-5 py-3 text-xs">{w.payment_destination}</td>
                  <td className="px-5 py-3"><WithdrawalStatusBadge status={w.status} /></td>
                  <td className="px-5 py-3 text-xs">{formatDateTime(w.created_at)}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {w.status === 'pending' && (
                        <button className="badge bg-gold-100 text-gold-700 hover:bg-gold-200" onClick={() => update(w, { status: 'under_review' }, 'withdrawal_requested', 'Withdrawal under review', `We have started reviewing withdrawal ${w.reference}.`)}>Review</button>
                      )}
                      {w.status === 'under_review' && (
                        <button className="badge bg-emerald-500 text-white hover:bg-emerald-600" onClick={() => update(w, { status: 'approved' }, 'withdrawal_approved', 'Withdrawal approved', `Withdrawal ${w.reference} was approved and is queued for payout.`)}>Approve</button>
                      )}
                      {w.status === 'approved' && (
                        <button className="badge bg-midnight-50 text-midnight-500 hover:bg-midnight-100" onClick={() => update(w, { status: 'processing' }, 'withdrawal_approved', 'Withdrawal processing', `Withdrawal ${w.reference} is being processed.`)}>Process</button>
                      )}
                      {w.status === 'processing' && (
                        <button className="badge bg-emerald-100 text-emerald-700 hover:bg-emerald-200" onClick={() => setPayoutTarget(w)}>Mark paid</button>
                      )}
                      {!['paid', 'rejected', 'failed'].includes(w.status) && (
                        <button className="badge bg-red-50 text-red-600 hover:bg-red-100" onClick={() => setRejectTarget(w)}>Reject</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mark paid */}
      <Modal open={!!payoutTarget} onClose={() => setPayoutTarget(null)} title="Mark as paid">
        <p className="text-sm text-charcoal-400">
          Confirm payout of {formatMoney(Number(payoutTarget?.net_amount ?? 0))} to {payoutTarget?.payment_destination}.
        </p>
        <label className="label mt-4">Payout reference (e.g. M-Pesa confirmation code)</label>
        <input className="input" value={payoutRef} onChange={(e) => setPayoutRef(e.target.value)} placeholder="QGH7XYZ123" />
        <div className="mt-4 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setPayoutTarget(null)}>Cancel</button>
          <button
            className="btn-primary"
            onClick={() => {
              if (payoutTarget) {
                update(
                  payoutTarget,
                  { status: 'paid', payout_reference: payoutRef || null, processed_at: new Date().toISOString() },
                  'withdrawal_completed',
                  'Withdrawal paid',
                  `${formatMoney(Number(payoutTarget.net_amount))} was sent to your destination. Reference: ${payoutRef || '—'}.`
                );
              }
              setPayoutTarget(null);
              setPayoutRef('');
            }}
          >
            Confirm payout
          </button>
        </div>
      </Modal>

      {/* Reject */}
      <Modal open={!!rejectTarget} onClose={() => setRejectTarget(null)} title="Reject withdrawal">
        <textarea className="input min-h-24" placeholder="Reason shown to the organiser…" value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} />
        <div className="mt-4 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setRejectTarget(null)}>Cancel</button>
          <button
            className="inline-flex items-center justify-center rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white hover:bg-red-600"
            onClick={() => {
              if (rejectTarget) {
                update(
                  rejectTarget,
                  { status: 'rejected', admin_note: rejectNote || null, processed_at: new Date().toISOString() },
                  'info_requested',
                  'Withdrawal rejected',
                  rejectNote || `Withdrawal ${rejectTarget.reference} was not approved. The funds remain in your campaign balance.`
                );
              }
              setRejectTarget(null);
              setRejectNote('');
            }}
          >
            Reject withdrawal
          </button>
        </div>
      </Modal>
    </AdminShell>
  );
}
