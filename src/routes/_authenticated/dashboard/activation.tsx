import { createFileRoute } from '@tanstack/react-router';
import { useState, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatDate, formatMoney, classnames } from '@/lib/utils';
import type { ActivationPayment } from '@/lib/types';
import { Zap, CheckCircle, Loader2, RefreshCw } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/activation')({
  head: () => ({ meta: [{ title: 'Account Activation — Donors Arena' }, { name: 'description', content: 'Activate your Donors Arena account.' }] }),
  component: ActivationPage,
});

type PageState = 'form' | 'waiting' | 'timeout';

function ActivationPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();

  const [pageState, setPageState] = useState<PageState>('form');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [busy, setBusy] = useState(false);
  const [transactionRequestId, setTransactionRequestId] = useState<string | null>(null);
  const [activationPaymentId, setActivationPaymentId] = useState<string | null>(null);

  const pollAttempts = useRef(0);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: payments, isPending: paymentsPending, refetch: refetchPayments } = useQuery({
    queryKey: ['activation-payments', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('activation_payments')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as unknown as ActivationPayment[];
    },
  });

  function stopPolling() {
    if (pollTimer.current) {
      clearTimeout(pollTimer.current);
      pollTimer.current = null;
    }
  }

  async function pollStatus(txnId: string, payId: string, attempt: number) {
    if (attempt >= 10) {
      setPageState('timeout');
      stopPolling();
      return;
    }
    try {
      const { data, error } = await supabase.functions.invoke('check-activation-status', {
        body: { transaction_request_id: txnId, activation_payment_id: payId },
      });
      if (error) throw error;
      const status: string = data?.status ?? '';
      if (status === 'completed') {
        stopPolling();
        await refreshProfile();
        queryClient.invalidateQueries({ queryKey: ['activation-payments'] });
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        refetchPayments();
        show('Account activated!', 'success');
        setPageState('form');
        return;
      }
      if (status === 'failed' || status === 'cancelled') {
        stopPolling();
        show('Payment failed or was cancelled. Please try again.', 'error');
        setPageState('form');
        return;
      }
    } catch {
      // ignore poll errors, keep trying
    }
    pollAttempts.current = attempt + 1;
    pollTimer.current = setTimeout(() => pollStatus(txnId, payId, attempt + 1), 5000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) {
      show('Enter your M-Pesa phone number', 'error');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke('initiate-activation-payment', {
        body: { user_id: user!.id, phone_number: phone.trim() },
      });
      if (error) throw error;
      const txnId: string = data?.transaction_request_id ?? '';
      const payId: string = data?.activation_payment_id ?? '';
      if (!txnId) {
        show(data?.message ?? 'Failed to initiate payment. Please try again.', 'error');
        return;
      }
      setTransactionRequestId(txnId);
      setActivationPaymentId(payId);
      pollAttempts.current = 0;
      setPageState('waiting');
      pollTimer.current = setTimeout(() => pollStatus(txnId, payId, 0), 5000);
    } catch (err: unknown) {
      show(err instanceof Error ? err.message : 'Failed to initiate payment', 'error');
    } finally {
      setBusy(false);
    }
  }

  function handleCheckNow() {
    if (transactionRequestId && activationPaymentId) {
      stopPolling();
      pollAttempts.current = 0;
      pollStatus(transactionRequestId, activationPaymentId, 0);
    }
  }

  function handleRetry() {
    stopPolling();
    setTransactionRequestId(null);
    setActivationPaymentId(null);
    pollAttempts.current = 0;
    setPageState('form');
  }

  const isActive =
    profile?.activation_status === 'active' || profile?.activation_status === 'waived';

  return (
    <DashboardShell title="Account Activation">
      <div className="space-y-6">
        {/* Activation status card */}
        {isActive ? (
          <div className="card flex items-start gap-4 border-emerald-200 bg-emerald-50 p-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-semibold text-emerald-700">Account Activated</h2>
              <p className="mt-1 text-sm text-emerald-600">
                Your account has been{' '}
                {profile?.activation_status === 'waived' ? 'waived (no fee required)' : 'activated'}.
              </p>
              {profile?.created_at && (
                <p className="mt-1 text-xs text-emerald-500">
                  Member since {formatDate(profile.created_at)}
                </p>
              )}
            </div>
          </div>
        ) : pageState === 'waiting' ? (
          /* Waiting for STK confirmation */
          <div className="card flex flex-col items-center gap-4 p-8 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
            <div>
              <h2 className="font-serif text-lg font-semibold text-midnight-700">
                Waiting for M-Pesa confirmation
              </h2>
              <p className="mt-1 text-sm text-charcoal-400">
                An STK push has been sent to <span className="font-medium">{phone}</span>. Enter your M-Pesa PIN to complete.
              </p>
            </div>
            <button
              className="btn-secondary !px-6 !py-2.5 text-sm"
              onClick={handleCheckNow}
            >
              <RefreshCw className="h-4 w-4" /> Check Payment Status
            </button>
          </div>
        ) : pageState === 'timeout' ? (
          /* Max attempts reached */
          <div className="card border-amber-200 bg-amber-50 p-6 text-center">
            <h2 className="font-serif text-lg font-semibold text-amber-700">Payment not confirmed</h2>
            <p className="mt-2 text-sm text-amber-600">
              We could not confirm your payment. Please check your M-Pesa and try again.
            </p>
            <button className="btn-primary mt-4 !px-6" onClick={handleRetry}>
              Try Again
            </button>
          </div>
        ) : (
          /* Activation form */
          <div className="card p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-semibold text-midnight-700">Activate your account</h2>
                <p className="text-xs text-charcoal-300">One-time KES 500 activation fee</p>
              </div>
            </div>

            <div className="mb-5 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
              <p className="font-semibold text-emerald-700 mb-1">💚 Your KES 500 goes to a good cause</p>
              <p>
                This one-time fee is <span className="font-semibold">not kept by Donors Arena</span> — it is added as a donation to the{' '}
                <span className="font-semibold">Donors Arena Community Fund</span>, which supports other fundraisers on the platform.
                We simply use it to keep the platform healthy and full of verified campaigns.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">M-Pesa Phone Number</label>
                <input
                  className="input"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0712 345 678"
                  required
                />
              </div>
              <div className="flex justify-end">
                <button className="btn-primary !px-6" type="submit" disabled={busy}>
                  {busy ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Initiating…</>
                  ) : (
                    <><Zap className="h-4 w-4" /> Pay KES 500 via M-Pesa</>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Activation payment history */}
        <div>
          <h3 className="mb-3 font-serif text-base font-semibold text-midnight-700">Payment History</h3>
          {paymentsPending ? (
            <TableSkeleton rows={3} cols={4} />
          ) : (payments ?? []).length === 0 ? (
            <EmptyState
              icon={Zap}
              title="No payment history"
              description="Your activation payment attempts will appear here."
            />
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-2xl text-left text-sm">
                <thead>
                  <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-300">
                  {payments!.map((p) => (
                    <tr key={p.id} className="text-charcoal-400">
                      <td className="px-5 py-3 text-xs">{formatDate(p.created_at)}</td>
                      <td className="px-5 py-3 font-serif font-semibold text-midnight-700">
                        {formatMoney(Number(p.amount))}
                      </td>
                      <td className="px-5 py-3">{p.phone_number ?? '—'}</td>
                      <td className="px-5 py-3">
                        <span
                          className={classnames(
                            'badge capitalize',
                            p.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : p.status === 'failed'
                              ? 'bg-red-100 text-red-600'
                              : p.status === 'waived'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-700'
                          )}
                        >
                          {p.status}
                        </span>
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
