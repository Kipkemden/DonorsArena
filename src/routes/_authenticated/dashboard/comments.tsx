import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { EmptyState } from '@/components/CampaignCard';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatDate, classnames } from '@/lib/utils';
import type { CampaignComment } from '@/lib/types';
import { MessageSquare, Reply, Loader2 } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/comments')({
  head: () => ({ meta: [{ title: 'Well-wisher Messages — Donors Arena' }, { name: 'description', content: 'Read and reply to well-wisher messages.' }] }),
  component: CommentsPage,
});

type CommentWithCampaign = CampaignComment & {
  campaigns: { id: string; title: string; organiser_id: string } | null;
};

function CommentsPage() {
  const { user, profile } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [replyTarget, setReplyTarget] = useState<CommentWithCampaign | null>(null);

  const { data: comments, isPending } = useQuery({
    queryKey: ['organiser-comments', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaign_comments')
        .select('*, campaigns!inner(id, title, organiser_id)')
        .eq('campaigns.organiser_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as CommentWithCampaign[];
    },
  });

  return (
    <DashboardShell title="Well-wisher Messages">
      {isPending ? (
        <TableSkeleton rows={6} cols={5} />
      ) : (comments ?? []).length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No messages yet"
          description="Messages from supporters on your campaigns will appear here."
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-3xl text-left text-sm">
            <thead>
              <tr className="border-b border-ivory-300 text-xs uppercase tracking-wider text-charcoal-300">
                <th className="px-5 py-3">Campaign</th>
                <th className="px-5 py-3">From</th>
                <th className="px-5 py-3">Message</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-300">
              {comments!.map((c) => (
                <tr key={c.id} className={classnames('text-charcoal-400', c.is_organiser ? 'bg-emerald-50/40' : '')}>
                  <td className="px-5 py-3 text-charcoal-500">{c.campaigns?.title ?? '—'}</td>
                  <td className="px-5 py-3">
                    <span className="font-medium text-charcoal-500">{c.author_name}</span>
                    {c.is_organiser && (
                      <span className="ml-1 badge bg-emerald-100 text-emerald-700 text-[10px]">Organiser</span>
                    )}
                  </td>
                  <td className="px-5 py-3 max-w-xs">
                    <span className="block truncate" title={c.content}>{c.content}</span>
                  </td>
                  <td className="px-5 py-3 text-xs">{formatDate(c.created_at)}</td>
                  <td className="px-5 py-3">
                    {!c.is_organiser && (
                      <button
                        onClick={() => setReplyTarget(c)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-emerald-600 hover:bg-emerald-50 transition-colors"
                      >
                        <Reply className="h-3.5 w-3.5" /> Reply
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {replyTarget && (
        <ReplyModal
          comment={replyTarget}
          authorName={profile?.full_name ?? 'Organiser'}
          onClose={() => setReplyTarget(null)}
          onReplied={() => {
            setReplyTarget(null);
            queryClient.invalidateQueries({ queryKey: ['organiser-comments'] });
            show('Reply posted', 'success');
          }}
        />
      )}
    </DashboardShell>
  );
}

function ReplyModal({
  comment,
  authorName,
  onClose,
  onReplied,
}: {
  comment: CommentWithCampaign;
  authorName: string;
  onClose: () => void;
  onReplied: () => void;
}) {
  const { user } = useAuth();
  const { show } = useToast();
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) {
      show('Enter a reply', 'error');
      return;
    }
    if (!comment.campaigns?.id) {
      show('Campaign not found', 'error');
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('campaign_comments').insert({
      campaign_id: comment.campaigns.id,
      author_name: authorName,
      author_id: user?.id ?? null,
      content: content.trim(),
      is_organiser: true,
    });
    setBusy(false);
    if (error) {
      show(error.message, 'error');
      return;
    }
    onReplied();
  }

  return (
    <Modal open onClose={onClose} title="Reply to message">
      <div className="mb-4 rounded-lg bg-ivory-100 p-4 text-sm">
        <p className="font-medium text-charcoal-500">{comment.author_name}</p>
        <p className="mt-1 text-charcoal-400">"{comment.content}"</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Your reply</label>
          <textarea
            className="input min-h-[100px] resize-y"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your reply…"
            required
          />
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" type="submit" disabled={busy}>
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Posting…</> : 'Post Reply'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
