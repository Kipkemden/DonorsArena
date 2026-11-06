import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { formatDateTime } from '@/lib/utils';
import type { VerificationSubmission } from '@/lib/types';
import { BadgeCheck, Clock, XCircle, FileText, ArrowLeft } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/verification')({
  head: () => ({ meta: [{ title: 'Verification — Donors Arena' }, { name: 'description', content: 'Verify your identity to unlock withdrawals and the Verified badge.' }] }),
  component: VerificationPage,
});

const DOC_KEYS = ['id_front', 'id_back', 'selfie', 'proof_of_residence', 'supporting_docs'] as const;
type DocKey = (typeof DOC_KEYS)[number];

function VerificationPage() {
  const { user, profile } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const status = profile?.verification_status ?? 'unverified';

  const { data: submissions } = useQuery({
    queryKey: ['my-verification', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('verification_submissions')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as VerificationSubmission[];
    },
  });

  const latest = submissions?.[0];

  const [textFields, setTextFields] = useState({
    id_number: '',
    organisation_name: '',
    registration_number: '',
  });

  const [files, setFiles] = useState<Record<DocKey, File | null>>({
    id_front: null,
    id_back: null,
    selfie: null,
    proof_of_residence: null,
    supporting_docs: null,
  });

  const [uploadedPaths, setUploadedPaths] = useState<Record<DocKey, string>>({
    id_front: '',
    id_back: '',
    selfie: '',
    proof_of_residence: '',
    supporting_docs: '',
  });

  function setTextField(key: keyof typeof textFields, value: string) {
    setTextFields((f) => ({ ...f, [key]: value }));
  }

  function setFile(key: DocKey, file: File | null) {
    setFiles((f) => ({ ...f, [key]: file }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setUploading(true);

    const paths: Record<DocKey, string> = { ...uploadedPaths };

    for (const key of DOC_KEYS) {
      const file = files[key];
      if (!file) continue;
      const storagePath = `${user!.id}/${key}/${Date.now()}_${file.name}`;
      const { data, error } = await supabase.storage
        .from('verification-documents')
        .upload(storagePath, file, { upsert: true });
      if (error) {
        show(`Upload failed for ${key.replace('_', ' ')}: ${error.message}`, 'error');
        setBusy(false);
        setUploading(false);
        return;
      }
      paths[key] = data.path;
    }

    setUploadedPaths(paths);
    setUploading(false);

    const { error } = await supabase.from('verification_submissions').insert({
      user_id: user!.id,
      id_number: textFields.id_number || null,
      organisation_name: textFields.organisation_name || null,
      registration_number: textFields.registration_number || null,
      id_front_url: paths['id_front'] || null,
      id_back_url: paths['id_back'] || null,
      selfie_url: paths['selfie'] || null,
      proof_of_residence_url: paths['proof_of_residence'] || null,
      supporting_docs_url: paths['supporting_docs'] || null,
      account_type: profile?.account_type ?? 'individual',
      status: 'pending',
    });
    setBusy(false);
    if (error) {
      show(error.message, 'error');
      return;
    }
    await supabase.from('profiles').update({ verification_status: 'pending' }).eq('id', user!.id);
    queryClient.invalidateQueries({ queryKey: ['my-verification'] });
    show('Documents submitted — review usually takes 48 hours', 'success');
  }

  const docField = (key: DocKey, label: string, hint: string, required = true) => (
    <div>
      <label className="label">{label}</label>
      <input
        className="input"
        type="file"
        accept="image/*,application/pdf"
        onChange={(e) => setFile(key, e.target.files?.[0] ?? null)}
        required={required && !uploadedPaths[key]}
      />
      {files[key] && (
        <p className="mt-1 text-xs text-emerald-600">Selected: {files[key]!.name}</p>
      )}
      <p className="mt-1 text-xs text-charcoal-300">{hint}</p>
    </div>
  );

  return (
    <DashboardShell title="Verification">
      <Link to="/dashboard" className="mb-6 inline-flex items-center gap-1.5 text-sm text-charcoal-400 hover:text-emerald-600">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>

      <div className="max-w-3xl space-y-6">
        {/* Status panel */}
        <div className="card p-6">
          <div className="flex items-center gap-3">
            {status === 'approved' ? (
              <BadgeCheck className="h-8 w-8 text-emerald-500" />
            ) : status === 'rejected' ? (
              <XCircle className="h-8 w-8 text-red-500" />
            ) : (
              <Clock className="h-8 w-8 text-gold-500" />
            )}
            <div>
              <h2 className="font-serif text-lg font-semibold text-midnight-700">
                {status === 'approved'
                  ? 'You are verified'
                  : status === 'pending'
                    ? 'Verification in progress'
                    : status === 'rejected'
                      ? 'Verification was not approved'
                      : status === 'info_requested'
                        ? 'We need more information'
                        : 'Get verified'}
              </h2>
              <p className="text-sm text-charcoal-400">
                {status === 'approved'
                  ? 'Your campaigns show the Verified badge and withdrawals are enabled.'
                  : status === 'pending'
                    ? 'Our team is reviewing your documents — usually within 48 hours.'
                    : status === 'rejected'
                      ? 'See the reviewer note below, correct the issue and submit again.'
                      : status === 'info_requested'
                        ? 'The reviewer has requested more information — see the note below.'
                        : 'Verify your identity to earn the Verified badge and enable withdrawals.'}
              </p>
            </div>
          </div>
          {latest?.admin_note && (
            <p className="mt-4 rounded-lg bg-gold-50 p-4 text-sm text-gold-700">
              <span className="font-semibold">Reviewer note:</span> {latest.admin_note}
            </p>
          )}
          <p className="mt-3 text-xs text-charcoal-300">
            Activation status: <span className="font-semibold capitalize">{profile?.activation_status ?? 'inactive'}</span> — a one-time KES 500 activation fee applies before payouts are released.{' '}
            <span className="text-emerald-600">This fee is donated to the Donors Arena Community Fund, not kept by us.</span>
          </p>
        </div>

        {latest && (
          <div className="card p-6">
            <h3 className="font-serif font-semibold text-midnight-700">Latest submission</h3>
            <p className="mt-1 text-xs text-charcoal-300">Submitted {formatDateTime(latest.created_at)} · status <span className="capitalize">{latest.status}</span></p>
            <ul className="mt-3 space-y-1 text-sm text-charcoal-400">
              {latest.id_number && <li>ID number: {latest.id_number}</li>}
              {([['ID front', latest.id_front_url], ['ID back', latest.id_back_url], ['Selfie', latest.selfie_url], ['Proof of residence', latest.proof_of_residence_url], ['Supporting docs', latest.supporting_docs_url]] as [string, string | null][]).map(([label, url]) =>
                url ? (
                  <li key={label}>
                    {label}: <a href={url} target="_blank" rel="noreferrer" className="text-emerald-600 hover:underline">view document</a>
                  </li>
                ) : null
              )}
            </ul>
          </div>
        )}

        {/* Submission form */}
        {status !== 'approved' && status !== 'pending' && (
          <form onSubmit={submit} className="card space-y-4 p-6">
            <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-midnight-700">
              <FileText className="h-5 w-5 text-emerald-500" /> Submit documents
            </h3>
            <div>
              <label className="label">National ID number</label>
              <input className="input" value={textFields.id_number} onChange={(e) => setTextField('id_number', e.target.value)} required />
            </div>
            {docField('id_front', 'ID — front', 'Upload a photo or scan of the front of your ID (JPEG, PNG, or PDF).')}
            {docField('id_back', 'ID — back', 'Upload a photo or scan of the back of your ID.')}
            {docField('selfie', 'Selfie holding your ID', 'A clear photo of you holding the ID.')}
            {docField('proof_of_residence', 'Proof of residence', 'Utility bill, rent slip or chief\'s letter.')}
            {docField('supporting_docs', 'Supporting documents', 'Hospital bills, fee structures, quotations — whatever backs your story.', false)}
            {profile?.account_type !== 'individual' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Organisation name</label>
                  <input className="input" value={textFields.organisation_name} onChange={(e) => setTextField('organisation_name', e.target.value)} />
                </div>
                <div>
                  <label className="label">Registration number</label>
                  <input className="input" value={textFields.registration_number} onChange={(e) => setTextField('registration_number', e.target.value)} />
                </div>
              </div>
            )}
            <button className="btn-primary" disabled={busy}>
              {uploading ? 'Uploading documents…' : busy ? 'Submitting…' : 'Submit for review'}
            </button>
          </form>
        )}
      </div>
    </DashboardShell>
  );
}
