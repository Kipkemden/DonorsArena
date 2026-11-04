import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatDateTime, formatMoney, downloadCsv, classnames } from '@/lib/utils';
import { Download } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/admin/activation-payments')({
  head: () => ({
    meta: [
      { title: 'Activation Payments — Donors Arena' },
      { name: 'description', content: 'Manage user activation payments and waivers.' },
    ],
  }),
  component: ActivationPaymentsPage,
});

type ActivationRow = {
  id: string;
  user_id: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'waived';
  transaction_request_id: string | null;
  checkout_request_id: string | null;
  phone_number: string | null;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
    phone: string;
    activation_status: string;
  } | null;
};

const STATUS_FILTERS = ['all', 'pending', 'completed', 'failed', 'waived'] as const;

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-emerald-50 text-emerald-600';
    case 'pending':
      return 'bg-gold-50 text-gold-600';
    case 'failed':
      return 'bg-red-50 text-red-600';
    case 'waived':
      return 'bg-midnight-50 text-midnight-600';
    default:
      return 'bg-ivory-200 text-charcoal-400';
  }
}

function ActivationPaymentsPage() {
  const { user, role, loading } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>('all');
  const [waiverTarget, setWaiverTarget] = useState<ActivationRow | null>(null);
  const [applying, setApplying] = useState(false);

  const { data: rows, isPending } = useQuery({
    queryKey: ['admin-activation-payments'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('activation_payments')
        .select('*, profiles(full_name, email, phone, activation_status)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as ActivationRow[];
    },
  });

  if (loading) {
    return (
      <AdminShell title="Activation Payments">
        <TableSkeleton rows={6} cols={7} />
      </AdminShell>
    );
  }
  if (role !== 'admin') {
    return (
      <AdminShell title="Activation Payments">
        <NotAuthorised />
      </AdminShell>
    );
  }

  const filtered = (rows ?? []).filter((r) => filter === 'all' || r.status === filter);

  async function issueWaiver() {
    if (!waiverTarget || !user) return;
    setApplying(true);

    // 1. Update activation_payments status to 'waived'
    const { error: paymentError } = await supabase
      .from('activation_payments')
      .update({ status: 'waived' })
      .eq('id', waiverTarget.id);

    if (paymentError) {
      show(paymentError.message, 'error');
      setApplying(false);
      return;
    }

    // 2. Update profile activation_status to 'active'
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ activation_status: 'active' })
      .eq('id', waiverTarget.user_id);

    if (profileError) {
      show(profileError.message, 'error');
      setApplying(false);
      return;
    }

    // 3. Insert audit log
    await supabase.from('audit_logs').insert({
      admin_id: user.id,
      action: 'activation.waived',
      entity_type: 'activation_payment',
      entity_id: waiverTarget.id,
      new_value: { status: 'waived' } as never,
    });

    setWaiverTarget(null);
    setApplying(false);
    queryClient.invalidateQueries({ queryKey: ['admin-activation-payments'] });
    show('Activation waiver issued successfully', 'success');
  }

  return (
    <AdminShell
      title="Activation Payments"
      action={
        <button
          className="btn-secondary !px-4 !py-2 text-sm"
          onClick={() =>
            downloadCsv('activation-payments.csv', [
              ['Date', 'Name', 'Email', 'Phone', 'Amount', 'Status', 'Transaction Ref'],
              ...(rows ?? []).map((r) => [
                formatDateTime(r.created_at),
                r.profiles?.full_name ?? '—',
                r.profiles?.email ?? '—',
                r.profiles?.phone ?? r.phone_number ?? '—',
                r.amount,
                r.status,
                r.transaction_request_id ?? '—',
              ]),
            ])
          }
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      }
    >
      {/* Status filter badges */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={classnames(
              'badge capitalize',
              filter === s
                ? 'bg-midnight-700 text-white'
                : 'border border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200'
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {isPending ? (
        <TableSkeleton rows={6} cols={7} />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-4xl text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">User Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Transaction Ref</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sm text-charcoal-300">
                    No activation payments found.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="text-charcoal-400">
                    <td className="whitespace-nowrap px-5 py-3 text-xs">{formatDateTime(r.created_at)}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-charcoal-500">{r.profiles?.full_name ?? '—'}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-charcoal-300">{r.profiles?.email ?? '—'}</td>
                    <td className="px-5 py-3 text-xs">{r.profiles?.phone ?? r.phone_number ?? '—'}</td>
                    <td className="px-5 py-3 text-right font-medium">{formatMoney(Number(r.amount))}</td>
                    <td className="px-5 py-3">
                      <span className={classnames('badge capitalize', statusBadgeClass(r.status))}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-charcoal-300">
                      {r.transaction_request_id ?? '—'}
                    </td>
                    <td className="px-5 py-3">
                      {(r.status === 'pending' || r.status === 'failed') && (
                        <button
                          className="badge bg-midnight-50 text-midnight-600 hover:bg-midnight-100"
                          onClick={() => setWaiverTarget(r)}
                        >
                          Issue Waiver
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Waiver confirmation modal */}
      <Modal
        open={!!waiverTarget}
        onClose={() => setWaiverTarget(null)}
        title="Issue Activation Waiver"
      >
        <p className="text-sm text-charcoal-400">
          This will waive the activation payment for{' '}
          <strong className="text-charcoal-500">{waiverTarget?.profiles?.full_name ?? 'this user'}</strong> and
          immediately set their account to <strong className="text-charcoal-500">active</strong>. This action
          is logged in the audit trail.
        </p>
        <div className="mt-4 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setWaiverTarget(null)} disabled={applying}>
            Cancel
          </button>
          <button className="btn-primary" onClick={issueWaiver} disabled={applying}>
            {applying ? 'Applying…' : 'Confirm Waiver'}
          </button>
        </div>
      </Modal>
    </AdminShell>
  );
}
