import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { TableSkeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import type { PlatformSettings } from '@/lib/types';

export const Route = createFileRoute('/_authenticated/admin/settings')({
  head: () => ({ meta: [{ title: 'Admin Settings — Donors Arena' }, { name: 'description', content: 'Platform-wide settings: fees and support contacts.' }] }),
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const { user, role, loading } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    platform_name: '',
    activation_fee: '',
    withdrawal_fee_pct: '',
    min_withdrawal: '',
    max_withdrawal: '',
    support_email: '',
    support_phone: '',
  });

  const { data: settings, isPending } = useQuery({
    queryKey: ['platform-settings'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase.from('platform_settings').select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data as PlatformSettings | null;
    },
  });

  useEffect(() => {
    if (settings) {
      setForm({
        platform_name: settings.platform_name,
        activation_fee: String(Number(settings.activation_fee)),
        withdrawal_fee_pct: String(Number(settings.withdrawal_fee_rate) * 100),
        min_withdrawal: String(Number(settings.min_withdrawal)),
        max_withdrawal: String(Number(settings.max_withdrawal)),
        support_email: settings.support_email,
        support_phone: settings.support_phone,
      });
    }
  }, [settings]);

  if (loading) {
    return <AdminShell title="Settings"><TableSkeleton rows={4} cols={3} /></AdminShell>;
  }
  if (role !== 'admin') {
    return <AdminShell title="Settings"><NotAuthorised /></AdminShell>;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setBusy(true);
    const patch = {
      platform_name: form.platform_name,
      activation_fee: Number(form.activation_fee),
      withdrawal_fee_rate: Number(form.withdrawal_fee_pct) / 100,
      min_withdrawal: Number(form.min_withdrawal),
      max_withdrawal: Number(form.max_withdrawal),
      support_email: form.support_email,
      support_phone: form.support_phone,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase.from('platform_settings').update(patch).eq('id', settings.id);
    setBusy(false);
    if (error) {
      show(error.message, 'error');
      return;
    }
    await supabase.from('audit_logs').insert({
      admin_id: user!.id,
      action: 'settings.updated',
      entity_type: 'platform_settings',
      entity_id: settings.id,
      new_value: patch as never,
    });
    queryClient.invalidateQueries({ queryKey: ['platform-settings'] });
    show('Settings saved — fees update across the site', 'success');
  }

  const field = (key: keyof typeof form, label: string, type = 'text') => (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} required />
    </div>
  );

  return (
    <AdminShell title="Platform settings">
      {isPending || !settings ? (
        <TableSkeleton rows={4} cols={3} />
      ) : (
        <form onSubmit={save} className="max-w-2xl space-y-6">
          <section className="card space-y-4 p-6">
            <h2 className="font-serif text-lg font-semibold text-midnight-700">Branding &amp; support</h2>
            {field('platform_name', 'Platform name')}
            {field('support_email', 'Support email', 'email')}
            {field('support_phone', 'Support phone')}
          </section>
          <section className="card space-y-4 p-6">
            <h2 className="font-serif text-lg font-semibold text-midnight-700">Fees &amp; limits</h2>
            <p className="text-sm text-charcoal-400">
              These values drive everything shown to users: the activation fee, the
              withdrawal fee and the withdrawal limits.
            </p>
            {field('activation_fee', 'One-time activation fee (KES)', 'number')}
            {field('withdrawal_fee_pct', 'Withdrawal fee (%)', 'number')}
            <div className="grid gap-4 sm:grid-cols-2">
              {field('min_withdrawal', 'Minimum withdrawal (KES)', 'number')}
              {field('max_withdrawal', 'Maximum withdrawal (KES)', 'number')}
            </div>
          </section>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
        </form>
      )}
    </AdminShell>
  );
}
