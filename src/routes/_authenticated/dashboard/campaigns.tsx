import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { StatusBadge, ProgressBar, EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal, ConfirmDialog } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { CATEGORIES } from '@/lib/categories';
import { formatMoney, formatMoneyShort, formatDate, classnames } from '@/lib/utils';
import type { Campaign } from '@/lib/types';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/campaigns')({
  head: () => ({ meta: [{ title: 'My Campaigns — Donors Arena' }, { name: 'description', content: 'Manage your fundraising campaigns.' }] }),
  component: MyCampaignsPage,
});

function MyCampaignsPage() {
  const { user } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [deleting, setDeleting] = useState<Campaign | null>(null);

  const { data: campaigns, isPending } = useQuery({
    queryKey: ['my-campaigns', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*, campaign_categories(name, slug)')
        .eq('organiser_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as (Campaign & { campaign_categories?: { name: string } | null })[];
    },
  });

  const { data: donations } = useQuery({
    queryKey: ['organiser-donations', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('donations')
        .select('campaign_id, amount, status')
        .eq('status', 'completed');
      if (error) throw error;
      return data as { campaign_id: string; amount: string | number }[];
    },
  });

  const raisedByCampaign = (campaignId: string) =>
    (donations ?? []).filter((d) => d.campaign_id === campaignId).reduce((s, d) => s + Number(d.amount), 0);

  async function remove(c: Campaign) {
    const { error } = await supabase.from('campaigns').delete().eq('id', c.id);
    if (error) {
      show(error.message, 'error');
      return;
    }
    show('Campaign deleted', 'success');
    queryClient.invalidateQueries({ queryKey: ['my-campaigns'] });
  }

  return (
    <DashboardShell
      title="My Campaigns"
      action={
        <Link to="/dashboard/campaigns/new" className="btn-primary !px-4 !py-2 text-sm">
          <Plus className="h-4 w-4" /> New Campaign
        </Link>
      }
    >
      {isPending ? (
        <TableSkeleton rows={6} cols={5} />
      ) : (campaigns ?? []).length === 0 ? (
        <EmptyState
          icon={Plus}
          title="No campaigns yet"
          description="Create your first campaign — tell the story, set a goal and reach supporters across Kenya."
          action={
            <Link to="/dashboard/campaigns/new" className="btn-primary">
              <Plus className="h-4 w-4" /> New Campaign
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {campaigns!.map((c) => {
            const raised = raisedByCampaign(c.id);
            return (
              <div key={c.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <img src={c.cover_image_url} alt={c.title} className="h-20 w-full rounded-lg object-cover sm:w-32" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif font-semibold text-midnight-700">{c.title}</h3>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-1 text-xs text-charcoal-300">
                    {(c as unknown as { campaign_categories?: { name: string } | null }).campaign_categories?.name ?? '—'} · created {formatDate(c.created_at)} · ends {formatDate(c.ends_at)}
                  </p>
                  {c.status === 'pending_review' && (
                    <p className="mt-1 text-xs text-gold-600">Under review — our team checks new campaigns within 48 hours.</p>
                  )}
                  {c.status === 'rejected' && (
                    <p className="mt-1 text-xs text-red-600">This campaign was not approved. Contact support for details.</p>
                  )}
                  <div className="mt-2 max-w-sm">
                    <ProgressBar raised={raised} target={Number(c.target_amount)} />
                    <p className="mt-1 text-xs text-charcoal-300">
                      {formatMoneyShort(raised)} raised of {formatMoney(Number(c.target_amount))}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button className="btn-secondary !px-3 !py-2 text-sm" onClick={() => setEditing(c)}>
                    <Pencil className="h-4 w-4" /> Edit
                  </button>
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50" onClick={() => setDeleting(c)}>
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <EditCampaignModal
          campaign={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            queryClient.invalidateQueries({ queryKey: ['my-campaigns'] });
            show('Campaign updated', 'success');
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove(deleting)}
        title="Delete campaign?"
        message={`"${deleting?.title}" and its donations record will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </DashboardShell>
  );
}

function EditCampaignModal({
  campaign,
  onClose,
  onSaved,
}: {
  campaign: Campaign;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { show } = useToast();
  const [title, setTitle] = useState(campaign.title);
  const [summary, setSummary] = useState(campaign.summary);
  const [description, setDescription] = useState(campaign.description);
  const [target, setTarget] = useState(String(Number(campaign.target_amount)));
  const [cover, setCover] = useState(campaign.cover_image_url);
  const [categoryId, setCategoryId] = useState(campaign.category_id);
  const [busy, setBusy] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['campaign-categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('campaign_categories').select('*').order('sort_order');
      if (error) throw error;
      return data;
    },
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase
      .from('campaigns')
      .update({
        title,
        summary,
        description,
        target_amount: Number(target),
        cover_image_url: cover,
        category_id: categoryId,
      })
      .eq('id', campaign.id);
    setBusy(false);
    if (error) {
      show(error.message, 'error');
      return;
    }
    onSaved();
  }

  return (
    <Modal open onClose={onClose} title="Edit campaign" maxWidth="max-w-xl">
      <form onSubmit={save} className="space-y-4">
        <div>
          <label className="label">Title</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label className="label">Summary ({summary.length}/160)</label>
          <input className="input" maxLength={160} value={summary} onChange={(e) => setSummary(e.target.value)} required />
        </div>
        <div>
          <label className="label">Story</label>
          <textarea className="input min-h-32" value={description} onChange={(e) => setDescription(e.target.value)} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Target amount (KES)</label>
            <input className="input" type="number" min={1000} value={target} onChange={(e) => setTarget(e.target.value)} required />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {(categories ?? []).map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Cover image URL</label>
          <input className="input" value={cover} onChange={(e) => setCover(e.target.value)} />
          {cover && <img src={cover} alt="Cover preview" className="mt-2 h-32 w-full rounded-lg object-cover" />}
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
    </Modal>
  );
}
