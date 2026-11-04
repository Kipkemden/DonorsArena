import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { TableSkeleton } from '@/components/Skeleton';
import { useAuth } from '@/lib/auth';
import { formatDateTime, downloadCsv, classnames } from '@/lib/utils';
import { Download } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/admin/audit-logs')({
  head: () => ({
    meta: [
      { title: 'Audit Logs — Donors Arena' },
      { name: 'description', content: 'Review all admin actions on the platform.' },
    ],
  }),
  component: AuditLogsPage,
});

type AuditRow = {
  id: string;
  admin_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  new_value: unknown;
  created_at: string;
  profiles: { full_name: string; email: string } | null;
};

function AuditLogsPage() {
  const { role, loading } = useAuth();
  const [page, setPage] = useState(0);
  const [actionFilter, setActionFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const PAGE_SIZE = 50;

  const { data: rows, isPending } = useQuery({
    queryKey: ['admin-audit-logs', page],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*, profiles!audit_logs_admin_id_fkey(full_name, email)')
        .order('created_at', { ascending: false })
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
      if (error) throw error;
      return data as AuditRow[];
    },
  });

  if (loading) {
    return (
      <AdminShell title="Audit Logs">
        <TableSkeleton rows={8} cols={6} />
      </AdminShell>
    );
  }
  if (role !== 'admin') {
    return (
      <AdminShell title="Audit Logs">
        <NotAuthorised />
      </AdminShell>
    );
  }

  const filtered = (rows ?? []).filter((r) => {
    if (actionFilter !== 'all' && !r.action.toLowerCase().includes(actionFilter.toLowerCase())) return false;
    if (dateFrom) {
      const from = new Date(dateFrom);
      from.setHours(0, 0, 0, 0);
      if (new Date(r.created_at) < from) return false;
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      if (new Date(r.created_at) > to) return false;
    }
    return true;
  });

  function truncateJson(val: unknown, max = 80): string {
    if (val === null || val === undefined) return '—';
    const str = typeof val === 'string' ? val : JSON.stringify(val);
    return str.length > max ? str.slice(0, max) + '…' : str;
  }

  function truncateId(id: string): string {
    if (!id) return '—';
    return id.length > 12 ? id.slice(0, 8) + '…' : id;
  }

  return (
    <AdminShell
      title="Audit Logs"
      action={
        <button
          className="btn-secondary !px-4 !py-2 text-sm"
          onClick={() =>
            downloadCsv('audit-logs.csv', [
              ['Date/Time', 'Admin', 'Email', 'Action', 'Entity Type', 'Entity ID', 'New Value'],
              ...filtered.map((r) => [
                formatDateTime(r.created_at),
                r.profiles?.full_name ?? '—',
                r.profiles?.email ?? '—',
                r.action,
                r.entity_type,
                r.entity_id,
                truncateJson(r.new_value),
              ]),
            ])
          }
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      }
    >
      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="label">Action filter</label>
          <input
            className="input"
            placeholder="e.g. user.suspension"
            value={actionFilter === 'all' ? '' : actionFilter}
            onChange={(e) => setActionFilter(e.target.value || 'all')}
          />
        </div>
        <div>
          <label className="label">Date from</label>
          <input
            className="input"
            type="date"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(0); }}
          />
        </div>
        <div>
          <label className="label">Date to</label>
          <input
            className="input"
            type="date"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(0); }}
          />
        </div>
        {(actionFilter !== 'all' || dateFrom || dateTo) && (
          <button
            className="badge border border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200"
            onClick={() => { setActionFilter('all'); setDateFrom(''); setDateTo(''); setPage(0); }}
          >
            Clear filters
          </button>
        )}
      </div>

      {isPending ? (
        <TableSkeleton rows={8} cols={6} />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-4xl text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                <th className="px-5 py-3">Date / Time</th>
                <th className="px-5 py-3">Admin</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Entity Type</th>
                <th className="px-5 py-3">Entity ID</th>
                <th className="px-5 py-3">New Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-charcoal-300">
                    No audit log entries found.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="text-charcoal-400">
                    <td className="whitespace-nowrap px-5 py-3 text-xs">{formatDateTime(r.created_at)}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-charcoal-500">{r.profiles?.full_name ?? '—'}</p>
                      <p className="text-xs text-charcoal-300">{r.profiles?.email ?? ''}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className={classnames('badge font-mono text-xs', 'bg-ivory-200 text-charcoal-500')}>
                        {r.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs capitalize">{r.entity_type}</td>
                    <td className="px-5 py-3 font-mono text-xs" title={r.entity_id}>
                      {truncateId(r.entity_id)}
                    </td>
                    <td className="max-w-xs px-5 py-3 font-mono text-xs text-charcoal-300">
                      {truncateJson(r.new_value)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="mt-4 flex items-center gap-3">
        <button
          className="btn-secondary !px-4 !py-2 text-sm"
          disabled={page === 0}
          onClick={() => setPage((p) => Math.max(0, p - 1))}
        >
          ← Prev
        </button>
        <span className="text-sm text-charcoal-400">Page {page + 1}</span>
        <button
          className="btn-secondary !px-4 !py-2 text-sm"
          disabled={(rows ?? []).length < PAGE_SIZE}
          onClick={() => setPage((p) => p + 1)}
        >
          Next →
        </button>
      </div>
    </AdminShell>
  );
}
