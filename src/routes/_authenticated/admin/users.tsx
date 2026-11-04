import { createFileRoute } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatDate, initials, downloadCsv, classnames } from '@/lib/utils';
import type { Profile } from '@/lib/types';
import { Search, Download } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/admin/users')({
  head: () => ({ meta: [{ title: 'Admin Users — Donors Arena' }, { name: 'description', content: 'Manage platform users.' }] }),
  component: AdminUsersPage,
});

function AdminUsersPage() {
  const { user, role, loading } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusTarget, setStatusTarget] = useState<{ profile: Profile; field: 'verification_status' | 'is_suspended' } | null>(null);
  const [newStatus, setNewStatus] = useState('');

  const { data: profiles, isPending } = useQuery({
    queryKey: ['admin-profiles'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data as Profile[];
    },
  });

  const { data: roles } = useQuery({
    queryKey: ['admin-roles'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase.from('user_roles').select('user_id, role');
      if (error) throw error;
      return data as { user_id: string; role: string }[];
    },
  });

  const roleByUser = useMemo(() => {
    const m = new Map<string, string>();
    (roles ?? []).forEach((r) => m.set(r.user_id, r.role));
    return m;
  }, [roles]);

  if (loading) {
    return <AdminShell title="Users"><TableSkeleton rows={8} cols={5} /></AdminShell>;
  }
  if (role !== 'admin') {
    return <AdminShell title="Users"><NotAuthorised /></AdminShell>;
  }

  const filtered = (profiles ?? []).filter((p) => {
    const needle = search.toLowerCase();
    return !needle || p.full_name.toLowerCase().includes(needle) || p.email.toLowerCase().includes(needle);
  });

  async function apply() {
    if (!statusTarget) return;
    const patch =
      statusTarget.field === 'is_suspended'
        ? { is_suspended: newStatus === 'suspended' }
        : { verification_status: newStatus };
    const { error } = await supabase.from('profiles').update(patch).eq('id', statusTarget.profile.id);
    if (error) {
      show(error.message, 'error');
      return;
    }
    await supabase.from('audit_logs').insert({
      admin_id: user!.id,
      action: statusTarget.field === 'is_suspended' ? 'user.suspension' : 'user.verification_status',
      entity_type: 'profile',
      entity_id: statusTarget.profile.id,
      new_value: patch as never,
    });
    setStatusTarget(null);
    queryClient.invalidateQueries({ queryKey: ['admin-profiles'] });
    show('User updated', 'success');
  }

  return (
    <AdminShell
      title="Users"
      action={
        <button
          className="btn-secondary !px-4 !py-2 text-sm"
          onClick={() =>
            downloadCsv('users.csv', [
              ['Name', 'Email', 'Phone', 'County', 'Account type', 'Role', 'Verification', 'Activation', 'Suspended', 'Joined'],
              ...(profiles ?? []).map((p) => [p.full_name, p.email, p.phone, p.county ?? '', p.account_type, roleByUser.get(p.id) ?? 'donor', p.verification_status, p.activation_status, String(p.is_suspended), formatDate(p.created_at)]),
            ])
          }
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      }
    >
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-300" />
        <input className="input pl-10" placeholder="Search name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isPending ? (
        <TableSkeleton rows={8} cols={5} />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-4xl text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Account</th>
                <th className="px-5 py-3">Verification</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-300">
              {filtered.map((p) => (
                <tr key={p.id} className="text-charcoal-400">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                        {initials(p.full_name)}
                      </div>
                      <div>
                        <p className="font-medium text-charcoal-500">{p.full_name}</p>
                        <p className="text-xs text-charcoal-300">{p.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={classnames('badge', roleByUser.get(p.id) === 'admin' ? 'bg-gold-100 text-gold-700' : 'bg-ivory-200 text-charcoal-500')}>
                      {roleByUser.get(p.id) ?? 'donor'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <p className="capitalize">{p.account_type}</p>
                    <p className="text-xs text-charcoal-300">{p.county ?? '—'}</p>
                  </td>
                  <td className="px-5 py-3">
                    <span className={classnames('badge capitalize', p.verification_status === 'approved' ? 'bg-emerald-50 text-emerald-600' : p.verification_status === 'pending' ? 'bg-gold-50 text-gold-600' : 'bg-ivory-200 text-charcoal-400')}>
                      {p.verification_status.replace('_', ' ')}
                    </span>
                    {p.is_suspended && <span className="badge ml-1 bg-red-100 text-red-700">Suspended</span>}
                  </td>
                  <td className="px-5 py-3 text-xs">{formatDate(p.created_at)}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        className={p.is_suspended ? 'badge bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'badge bg-red-50 text-red-600 hover:bg-red-100'}
                        onClick={() => {
                          setStatusTarget({ profile: p, field: 'is_suspended' });
                          setNewStatus(p.is_suspended ? 'active' : 'suspended');
                        }}
                      >
                        {p.is_suspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                      <button
                        className="badge border border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200"
                        onClick={() => {
                          setStatusTarget({ profile: p, field: 'verification_status' });
                          setNewStatus(p.verification_status);
                        }}
                      >
                        Set status
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!statusTarget} onClose={() => setStatusTarget(null)} title="Update user">
        {statusTarget?.field === 'is_suspended' ? (
          <p className="text-sm text-charcoal-400">
            {newStatus === 'suspended'
              ? `Suspend ${statusTarget?.profile.full_name}? Their campaigns stay live but they cannot sign in to manage them.`
              : `Remove the suspension from ${statusTarget?.profile.full_name}?`}
          </p>
        ) : (
          <div>
            <label className="label">Verification status</label>
            <select className="input" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              {['unverified', 'pending', 'approved', 'rejected', 'info_requested'].map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
        )}
        <div className="mt-4 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setStatusTarget(null)}>Cancel</button>
          <button className="btn-primary" onClick={apply}>Apply</button>
        </div>
      </Modal>
    </AdminShell>
  );
}
