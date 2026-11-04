import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { EmptyState } from '@/components/CampaignCard';
import { useAuth } from '@/lib/auth';
import { timeAgo, classnames } from '@/lib/utils';
import type { Notification } from '@/lib/types';
import { Bell, Heart, BadgeCheck, AlertCircle, Banknote, MessageCircle, CheckCheck } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/notifications')({
  head: () => ({ meta: [{ title: 'Notifications — Donors Arena' }, { name: 'description', content: 'Your Donors Arena notifications.' }] }),
  component: NotificationsPage,
});

const ICONS: Record<string, typeof Bell> = {
  donation_received: Heart,
  verification_approved: BadgeCheck,
  verification_rejected: AlertCircle,
  campaign_approved: BadgeCheck,
  campaign_rejected: AlertCircle,
  withdrawal_requested: Banknote,
  withdrawal_approved: Banknote,
  withdrawal_completed: Banknote,
  new_comment: MessageCircle,
  info_requested: AlertCircle,
};

function NotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications, isPending } = useQuery({
    queryKey: ['notifications', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Notification[];
    },
  });

  const unread = (notifications ?? []).filter((n) => !n.is_read).length;

  async function markAllRead() {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user!.id).eq('is_read', false);
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  }

  return (
    <DashboardShell
      title="Notifications"
      action={
        <button className="btn-secondary !px-4 !py-2 text-sm" onClick={markAllRead} disabled={unread === 0}>
          <CheckCheck className="h-4 w-4" /> Mark all as read {unread > 0 && `(${unread})`}
        </button>
      }
    >
      {isPending ? (
        <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-ivory-300" />)}</div>
      ) : (notifications ?? []).length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Donations, approvals and withdrawal updates will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications!.map((n) => {
            const Icon = ICONS[n.type] ?? Bell;
            return (
              <div
                key={n.id}
                className={classnames(
                  'flex items-start gap-4 rounded-xl border p-4',
                  n.is_read ? 'border-ivory-300 bg-white' : 'border-emerald-200 bg-emerald-50/50'
                )}
              >
                <div className={classnames('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', n.is_read ? 'bg-ivory-200 text-charcoal-400' : 'bg-emerald-500 text-white')}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-charcoal-500">{n.title}</p>
                  <p className="mt-0.5 text-sm text-charcoal-400">{n.message}</p>
                  <p className="mt-1 text-xs text-charcoal-300">{timeAgo(n.created_at)}</p>
                </div>
                {n.link && (
                  <Link to={n.link as never} className="btn-ghost shrink-0 text-sm text-emerald-600">
                    View
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
