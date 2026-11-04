import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AdminShell, NotAuthorised } from '@/components/AdminShell';
import { TableSkeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatDateTime, classnames } from '@/lib/utils';
import type { VerificationSubmission } from '@/lib/types';

export const Route = createFileRoute('/_authenticated/admin/verification')({
  head: () => ({ meta: [{ title: 'Admin Verification — Donors Arena' }, { name: 'description', content: 'Review organiser identity verification submissions.' }] }),
  component: AdminVerificationPage,
});

type Row = VerificationSubmission & {
  profiles: { full_name: string; email: string; account_type: string; organisation_name: string | null } | null;
};

/** Renders a document link, generating a signed URL for storage paths. */
function DocumentLink({ label, path }: { label: string; path: string | null }) {
  if (!path) return null;

  // If it already starts with http/https it's a legacy raw URL — open directly.
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return (
      <a href={path} target="_blank" rel="noreferrer" className="badge bg-ivory-200 text-charcoal-500 hover:bg-ivory-300">
        {label} ↗
      </a>
    );
  }

  // Otherwise it's a storage path — generate a signed URL on click.
  async function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    const { data, error } = await supabase.storage
      .from('verification-documents')
      .createSignedUrl(path!, 3600);
    if (error || !data?.signedUrl) {
      alert(`Could not generate link: ${error?.message ?? 'unknown error'}`);
      return;
    }
    window.open(data.signedUrl, '_blank', 'noreferrer');
  }

  return (
    <a
      href="#"
      onClick={handleClick}
      rel="noreferrer"
      className="badge bg-ivory-200 text-charcoal-500 hover:bg-ivory-300"
    >
      {label} ↗
    </a>
  );
}

function AdminVerificationPage() {
  const { user, role, loading } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('pending');
  const [noteTarget, setNoteTarget] = useState<{ row: Row; mode: 'info_requested' | 'rejected' } | null>(null);
  const [note, setNote] = useState('');

  const { data: rows, isPending } = useQuery({
    queryKey: ['admin-verifications'],
    enabled: role === 'admin',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('verification_submissions')
        .select('*, profiles(full_name, email, account_type, organisation_name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      // Filter out any submission from an admin account — admins are pre-trusted
      // and never need to go through the identity verification queue.
      const adminRoles = await supabase.from('user_roles').select('user_id').eq('role', 'admin');
      const adminIds = new Set((adminRoles.data ?? []).map((r) => r.user_id));
      return (data as Row[]).filter((r) => !adminIds.has(r.user_id));
    },
  });

  if (loading) {
    return <AdminShell title="Verification"><TableSkeleton rows={6} cols={4} /></AdminShell>;
  }
  if (role !== 'admin') {
    return <AdminShell title="Verification"><NotAuthorised /></AdminShell>;
  }

  const filtered = (rows ?? []).filter((r) => filter === 'all' || r.status === filter);

  async function decide(row: Row, status: 'approved' | 'rejected' | 'info_requested', adminNote: string) {
    // Update the submission record.
    const { error } = await supabase
      .from('verification_submissions')
      .update({ status, admin_note: adminNote || null, reviewed_by: user!.id, reviewed_at: new Date().toISOString() })
      .eq('id', row.id);
    if (error) {
      show(error.message, 'error');
      return;
    }
    // Mirror the decision onto the organiser profile.
    // Only update verification_status — activation_status is a separate step
    // gated behind the KES 500 fee and must never be auto-set here.
    const profileStatus = status === 'approved' ? 'approved' : status;
    if (row.profiles) {
      await supabase.from('profiles').update({ verification_status: profileStatus }).eq('id', row.user_id);
    }
    const titles: Record<string, string> = {
      approved: 'You are verified!',
      rejected: 'Verification not approved',
      info_requested: 'More information needed',
    };
    await supabase.from('notifications').insert({
      user_id: row.user_id,
      type: status === 'approved' ? 'verification_approved' : status === 'rejected' ? 'verification_rejected' : 'info_requested',
      title: titles[status] ?? 'Verification update',
      message: adminNote || (status === 'approved' ? 'Your identity is verified. The Verified badge is now on your campaigns.' : 'Please review the note in your dashboard and resubmit.'),
      link: '/dashboard/verification',
    });
    await supabase.from('audit_logs').insert({
      admin_id: user!.id,
      action: `verification.${status}`,
      entity_type: 'verification_submission',
      entity_id: row.id,
      new_value: { status, admin_note: adminNote } as never,
    });
    queryClient.invalidateQueries({ queryKey: ['admin-verifications'] });
    show(`Submission ${status.replace('_', ' ')}`, 'success');
  }

  return (
    <AdminShell title="Verification queue">
      <div className="flex flex-wrap gap-2">
        {['pending', 'approved', 'rejected', 'info_requested', 'all'].map((s) => (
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
        <TableSkeleton rows={5} cols={4} />
      ) : filtered.length === 0 ? (
        <p className="mt-6 text-sm text-charcoal-300">Nothing in this queue.</p>
      ) : (
        <div className="mt-4 space-y-4">
          {filtered.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-serif font-semibold text-midnight-700">{r.profiles?.full_name ?? 'Unknown applicant'}</p>
                  <p className="text-xs text-charcoal-300">
                    {r.profiles?.email} · {r.account_type ?? r.profiles?.account_type ?? 'individual'} · submitted {formatDateTime(r.created_at)}
                  </p>
                  {r.organisation_name && (
                    <p className="mt-1 text-xs text-charcoal-400">Organisation: {r.organisation_name} {r.registration_number ? `(#${r.registration_number})` : ''}</p>
                  )}
                  {r.id_number && <p className="mt-1 text-xs text-charcoal-400">ID number: {r.id_number}</p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {([['ID front', r.id_front_url], ['ID back', r.id_back_url], ['Selfie', r.selfie_url], ['Proof of residence', r.proof_of_residence_url], ['Supporting docs', r.supporting_docs_url]] as [string, string | null][])
                      .filter(([, url]) => !!url)
                      .map(([label, url]) => (
                        <DocumentLink key={label} label={label} path={url} />
                      ))}
                  </div>
                  {r.admin_note && <p className="mt-2 rounded bg-gold-50 p-2 text-xs text-gold-700">Note: {r.admin_note}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={classnames(
                    'badge capitalize',
                    r.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : r.status === 'pending' ? 'bg-gold-50 text-gold-600' : 'bg-red-50 text-red-600'
                  )}>
                    {r.status.replace('_', ' ')}
                  </span>
                  {r.status !== 'approved' && (
                    <div className="flex gap-1.5">
                      <button className="badge bg-emerald-500 text-white hover:bg-emerald-600" onClick={() => decide(r, 'approved', '')}>Approve</button>
                      <button className="badge bg-gold-100 text-gold-700 hover:bg-gold-200" onClick={() => { setNoteTarget({ row: r, mode: 'info_requested' }); setNote(''); }}>Request info</button>
                      <button className="badge bg-red-50 text-red-600 hover:bg-red-100" onClick={() => { setNoteTarget({ row: r, mode: 'rejected' }); setNote(''); }}>Reject</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!noteTarget} onClose={() => setNoteTarget(null)} title={noteTarget?.mode === 'rejected' ? 'Reject submission' : 'Request more information'}>
        <textarea
          className="input min-h-24"
          placeholder="Explain what the applicant should fix or provide…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="mt-4 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setNoteTarget(null)}>Cancel</button>
          <button
            className={noteTarget?.mode === 'rejected' ? 'inline-flex items-center justify-center rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white hover:bg-red-600' : 'btn-primary'}
            onClick={() => {
              if (noteTarget) decide(noteTarget.row, noteTarget.mode, note);
              setNoteTarget(null);
            }}
          >
            {noteTarget?.mode === 'rejected' ? 'Reject' : 'Send request'}
          </button>
        </div>
      </Modal>
    </AdminShell>
  );
}
