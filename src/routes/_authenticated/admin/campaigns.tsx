import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { StatusBadge } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatMoney, formatDate, classnames } from '@/lib/utils';
import type { Campaign } from '@/lib/types';

export const Route = createFileRoute('/_authenticated/admin/campaigns')({
  head: () => ({ meta: [{ title: 'Admin Campaigns — Donors Arena' }, { name: 'description', content: 'Review and moderate all campaigns.' }] }),
  component: AdminCampaignsPage,
});

function AdminCampaignsPage() {
  const { user, role, loading } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all');
  const [rejecting, setRejecting] = useState<Campaign | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data: campaigns, isPending } = useQuery({
    queryKey: ['admin-campaigns'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*, profiles(full_name), campaign_categories(name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as (Campaign & { profiles: { full_name: string } | null; campaign_categories: { name: string } | null })[];
    },
  });

  if (loading) {
    return (
      <AdminShell title="Campaigns"><TableSkeleton rows={8} cols={5} /></AdminShell>
    );
  }
  if (role !== 'admin') {
    return (
      <AdminShell title="Campaigns"><NotAuthorised /></AdminShell>
    );
  }

  const filtered = (campaigns ?? []).filter((c) => filter === 'all' || c.status === filter);

  async function audit(action: string, entityType: string, entityId: string, newValue: unknown) {
    await supabase.from('audit_logs').insert({
      admin_id: user!.id,
      action,
      entity_type: entityType,
      entity_id: entityId,
      new_value: newValue as never,
    });
  }

  async function notify(organiserId: string | null | undefined, type: string, title: string, message: string) {
    if (!organiserId) return;
    await supabase.from('notifications').insert({ user_id: organiserId, type, title, message });
  }

  async function updateStatus(c: Campaign, status: string) {
    const { error } = await supabase
      .from('campaigns')
      .update({ status, approved_at: status === 'approved' ? new Date().toISOString() : c.approved_at })
      .eq('id', c.id);
    if (error) {
      show(error.message, 'error');
      return false;
    }
    if (status === 'approved') {
      await notify(c.organiser_id, 'campaign_approved', 'Campaign approved', `"${c.title}" is now live. Share it with your community!`);
      await audit('campaign.approved', 'campaign', c.id, { status });
      show('Campaign approved and live', 'success');
    } else if (status === 'suspended') {
      await notify(c.organiser_id, 'campaign_rejected', 'Campaign suspended', `"${c.title}" has been suspended pending review.`);
      await audit('campaign.suspended', 'campaign', c.id, { status });
      show('Campaign suspended', 'success');
    } else if (status === 'approved' && c.status === 'suspended') {
      show('Campaign reinstated', 'success');
    }
    queryClient.invalidateQueries({ queryKey: ['admin-campaigns'] });
    return true;
  }

  async function toggleFeature(c: Campaign) {
    const { error } = await supabase.from('campaigns').update({ is_featured: !c.is_featured }).eq('id', c.id);
    if (error) {
      show(error.message, 'error');
      return;
    }
    await audit('campaign.featured', 'campaign', c.id, { is_featured: !c.is_featured });
    queryClient.invalidateQueries({ queryKey: ['admin-campaigns'] });
  }

  async function reject() {
    if (!rejecting) return;
    const { error } = await supabase
      .from('campaigns')
      .update({ status: 'rejected' })
      .eq('id', rejecting.id);
    if (error) {
      show(error.message, 'error');
      return;
    }
    await notify(rejecting.organiser_id, 'campaign_rejected', 'Campaign not approved', rejectReason || `"${rejecting.title}" was not approved. Contact support for details.`);
    await audit('campaign.rejected', 'campaign', rejecting.id, { reason: rejectReason });
    setRejecting(null);
    setRejectReason('');
    queryClient.invalidateQueries({ queryKey: ['admin-campaigns'] });
    show('Campaign rejected', 'success');
  }

  return (
    <AdminShell title="All campaigns">
      <div className="flex flex-wrap gap-2">
        {['all', 'pending_review', 'approved', 'rejected', 'suspended', 'draft', 'completed', 'expired'].map((s) => (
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
        <TableSkeleton rows={8} cols={5} />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-4xl text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                <th className="px-5 py-3">Campaign</th>
                <th className="px-5 py-3">Organiser</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Target</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Created</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-300">
              {filtered.map((c) => (
                <tr key={c.id} className="text-charcoal-400">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={c.cover_image_url} alt="" className="h-10 w-14 rounded object-cover" />
                      <div>
                        <p className="font-medium text-charcoal-500">{c.title}</p>
                        {c.is_featured && <span className="badge bg-gold-100 text-gold-700">Featured</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">{c.profiles?.full_name ?? '—'}</td>
                  <td className="px-5 py-3">{c.campaign_categories?.name ?? '—'}</td>
                  <td className="px-5 py-3">{formatMoney(Number(c.target_amount))}</td>
                  <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-5 py-3 text-xs">{formatDate(c.created_at)}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {c.status === 'pending_review' && (
                        <>
                          <button className="badge bg-emerald-500 text-white hover:bg-emerald-600" onClick={() => updateStatus(c, 'approved')}>Approve</button>
                          <button className="badge bg-red-50 text-red-600 hover:bg-red-100" onClick={() => setRejecting(c)}>Reject</button>
                        </>
                      )}
                      {c.status === 'approved' && (
                        <button className="badge bg-red-50 text-red-600 hover:bg-red-100" onClick={() => updateStatus(c, 'suspended')}>Suspend</button>
                      )}
                      {c.status === 'suspended' && (
                        <button className="badge bg-emerald-500 text-white hover:bg-emerald-600" onClick={() => updateStatus(c, 'approved')}>Reinstate</button>
                      )}
                      <button className="badge border border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200" onClick={() => toggleFeature(c)}>
                        {c.is_featured ? 'Unfeature' : 'Feature'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Reject campaign">
        <p className="text-sm text-charcoal-400">
          Rejecting "{rejecting?.title}". The organiser will be notified with your reason.
        </p>
        <textarea
          className="input mt-3 min-h-24"
          placeholder="Reason, e.g. 'The supporting hospital quotation could not be verified.'"
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
        <div className="mt-4 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setRejecting(null)}>Cancel</button>
          <button className="inline-flex items-center justify-center rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white hover:bg-red-600" onClick={reject}>
            Reject campaign
          </button>
        </div>
      </Modal>
    </AdminShell>
  );
}
