import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatDateTime, classnames } from '@/lib/utils';
import type { Report } from '@/lib/types';
import { Flag } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/admin/reports')({
  head: () => ({ meta: [{ title: 'Admin Reports — Donors Arena' }, { name: 'description', content: 'Review reports raised against campaigns.' }] }),
  component: AdminReportsPage,
});

type Row = Report & { campaigns: { title: string; slug: string } | null };

function AdminReportsPage() {
  const { user, role, loading } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all');

  const { data: rows, isPending } = useQuery({
    queryKey: ['admin-reports'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reports')
        .select('*, campaigns(title, slug)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Row[];
    },
  });

  if (loading) {
    return <AdminShell title="Reports"><TableSkeleton rows={5} cols={4} /></AdminShell>;
  }
  if (role !== 'admin') {
    return <AdminShell title="Reports"><NotAuthorised /></AdminShell>;
  }

  const filtered = (rows ?? []).filter((r) => filter === 'all' || r.status === filter);

  async function setStatus(r: Row, status: 'reviewed' | 'resolved') {
    const { error } = await supabase.from('reports').update({ status }).eq('id', r.id);
    if (error) {
      show(error.message, 'error');
      return;
    }
    await supabase.from('audit_logs').insert({
      admin_id: user!.id,
      action: `report.${status}`,
      entity_type: 'report',
      entity_id: r.id,
      new_value: { status } as never,
    });
    queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
    show(`Report marked ${status}`, 'success');
  }

  return (
    <AdminShell title="Reports">
      <div className="flex flex-wrap gap-2">
        {['all', 'pending', 'reviewed', 'resolved'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={classnames(
              'badge capitalize',
              filter === s ? 'bg-midnight-700 text-white' : 'border border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200'
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {isPending ? (
        <TableSkeleton rows={5} cols={4} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Flag} title="No reports" description="Reports raised by users against campaigns will appear here." />
      ) : (
        <div className="mt-4 space-y-4">
          {filtered.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-serif font-semibold text-midnight-700">{r.reason}</p>
                  <p className="mt-1 text-sm text-charcoal-400">{r.details || 'No further details provided.'}</p>
                  <p className="mt-2 text-xs text-charcoal-300">
                    Campaign:{' '}
                    {r.campaigns ? (
                      <Link to="/campaign/$slug" params={{ slug: r.campaigns.slug }} className="text-emerald-600 hover:underline">
                        {r.campaigns.title}
                      </Link>
                    ) : (
                      '—'
                    )}
                    {' '}· reported {formatDateTime(r.created_at)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={classnames('badge capitalize', r.status === 'pending' ? 'bg-gold-50 text-gold-600' : r.status === 'resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-ivory-200 text-charcoal-400')}>
                    {r.status}
                  </span>
                  <div className="flex gap-1.5">
                    {r.status === 'pending' && (
                      <button className="badge bg-ivory-200 text-charcoal-500 hover:bg-ivory-300" onClick={() => setStatus(r, 'reviewed')}>Mark reviewed</button>
                    )}
                    {r.status !== 'resolved' && (
                      <button className="badge bg-emerald-500 text-white hover:bg-emerald-600" onClick={() => setStatus(r, 'resolved')}>Resolve</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
