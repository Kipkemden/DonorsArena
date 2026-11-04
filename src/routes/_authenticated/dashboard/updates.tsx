import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal, ConfirmDialog } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatDate, classnames } from '@/lib/utils';
import type { Campaign, CampaignUpdate } from '@/lib/types';
import { FileText, Plus, Trash2, Loader2 } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/updates')({
  head: () => ({ meta: [{ title: 'Campaign Updates — Donors Arena' }, { name: 'description', content: 'Post and manage campaign updates.' }] }),
  component: UpdatesPage,
});

type UpdateWithCampaign = CampaignUpdate & { campaigns: { id: string; title: string } | null };

function UpdatesPage() {
  const { user } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [postOpen, setPostOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UpdateWithCampaign | null>(null);

  const { data: campaigns } = useQuery({
    queryKey: ['my-campaigns', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('organiser_id', user!.id);
      if (error) throw error;
      return data as Campaign[];
    },
  });

  const campaignIds = (campaigns ?? []).map((c) => c.id);

  const { data: updates, isPending } = useQuery({
    queryKey: ['campaign-updates', user?.id],
    enabled: !!user && campaignIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaign_updates')
        .select('*, campaigns(id, title)')
        .in('campaign_id', campaignIds)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as UpdateWithCampaign[];
    },
  });

  async function handleDelete(update: UpdateWithCampaign) {
    const { error } = await supabase.from('campaign_updates').delete().eq('id', update.id);
    if (error) {
      show(error.message, 'error');
    } else {
      queryClient.invalidateQueries({ queryKey: ['campaign-updates'] });
      show('Update deleted', 'success');
    }
    setDeleteTarget(null);
  }

  return (
    <DashboardShell
      title="Campaign Updates"
      action={
        <button
          className="btn-primary !px-4 !py-2 text-sm"
          onClick={() => setPostOpen(true)}
          disabled={!campaigns || campaigns.length === 0}
        >
          <Plus className="h-4 w-4" /> Post Update
        </button>
      }
    >
      {isPending && campaignIds.length > 0 ? (
        <TableSkeleton rows={5} cols={4} />
      ) : (updates ?? []).length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No updates yet"
          description="Post updates to keep your supporters informed about campaign progress."
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-3xl text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                <th className="px-5 py-3">Campaign</th>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-300">
              {updates!.map((u) => (
                <tr key={u.id} className="text-charcoal-400">
                  <td className="px-5 py-3 text-charcoal-500">{u.campaigns?.title ?? '—'}</td>
                  <td className="px-5 py-3 font-medium text-charcoal-500">{u.title}</td>
                  <td className="px-5 py-3 text-xs">{formatDate(u.created_at)}</td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => setDeleteTarget(u)}
                      className={classnames(
                        'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-red-500',
                        'hover:bg-red-50 transition-colors'
                      )}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {postOpen && (
        <PostUpdateModal
          campaigns={campaigns ?? []}
          onClose={() => setPostOpen(false)}
          onPosted={() => {
            setPostOpen(false);
            queryClient.invalidateQueries({ queryKey: ['campaign-updates'] });
            show('Update posted successfully', 'success');
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          open
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => handleDelete(deleteTarget)}
          title="Delete update"
          message={`Delete "${deleteTarget.title}"? This cannot be undone.`}
          confirmLabel="Delete"
          danger
        />
      )}
    </DashboardShell>
  );
}

function PostUpdateModal({
  campaigns,
  onClose,
  onPosted,
}: {
  campaigns: Campaign[];
  onClose: () => void;
  onPosted: () => void;
}) {
  const { show } = useToast();
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!campaignId) {
      show('Select a campaign', 'error');
      return;
    }
    if (!title.trim()) {
      show('Enter a title', 'error');
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('campaign_updates').insert({
      campaign_id: campaignId,
      title: title.trim(),
      content: content.trim(),
    });
    setBusy(false);
    if (error) {
      show(error.message, 'error');
      return;
    }
    onPosted();
  }

  return (
    <Modal open onClose={onClose} title="Post Update">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Campaign</label>
          <select className="input" value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
            {campaigns.length === 0 && <option value="">No campaigns</option>}
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Title</label>
          <input
            className="input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Content</label>
          <textarea
            className="input min-h-[120px] resize-y"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share what's happening with your campaign…"
          />
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" type="submit" disabled={busy || campaigns.length === 0}>
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Posting…</> : 'Post Update'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
