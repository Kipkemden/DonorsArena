import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { slugify, classnames } from '@/lib/utils';
import { ArrowLeft, UploadCloud } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/campaigns/new')({
  head: () => ({ meta: [{ title: 'New Campaign — Donors Arena' }, { name: 'description', content: 'Create a new fundraising campaign.' }] }),
  component: NewCampaignPage,
});

const COUNTIES = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Kiambu', 'Machakos', 'Uasin Gishu (Eldoret)', 'Kakamega', 'Nyeri', 'Meru', 'Kilifi', 'Baringo', 'Kericho', 'Siaya', 'Homa Bay', "Murang'a", 'Kisii', 'Turkana', 'Garissa', 'Other'];
const RELATIONS = ['Self', 'Spouse', 'Child', 'Parent', 'Sibling', 'Other relative', 'Community member'];

function NewCampaignPage() {
  const { user } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    title: '',
    summary: '',
    description: '',
    beneficiary_name: '',
    beneficiary_relationship: 'Self',
    county: 'Nairobi',
    location: '',
    target_amount: '',
    duration_days: '30',
    video_url: '',
    reason: '',
    fund_breakdown: '',
  });
  const [categoryId, setCategoryId] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>('');

  const { data: categories } = useQuery({
    queryKey: ['campaign-categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('campaign_categories').select('*').order('sort_order');
      if (error) throw error;
      return data as { id: string; name: string }[];
    },
  });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId) {
      show('Choose a category', 'error');
      return;
    }
    if (!coverFile) {
      show('Upload a cover image for your campaign', 'error');
      return;
    }
    setBusy(true);

    // Upload cover image to Supabase Storage
    const ext = coverFile.name.split('.').pop() ?? 'jpg';
    const storagePath = `${user!.id}/${Date.now()}.${ext}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('campaign-images')
      .upload(storagePath, coverFile, { upsert: true });
    if (uploadError) {
      show(`Image upload failed: ${uploadError.message}`, 'error');
      setBusy(false);
      return;
    }
    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('campaign-images')
      .getPublicUrl(uploadData.path);

    const duration = Number(form.duration_days);
    const { error } = await supabase.from('campaigns').insert({
      slug: slugify(form.title) + '-' + Math.random().toString(36).slice(2, 6),
      organiser_id: user!.id,
      title: form.title.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      category_id: categoryId,
      beneficiary_name: form.beneficiary_name.trim(),
      beneficiary_relationship: form.beneficiary_relationship,
      county: form.county,
      location: form.location.trim() || form.county,
      target_amount: Number(form.target_amount),
      currency: 'KES',
      cover_image_url: publicUrl,
      video_url: form.video_url.trim() || null,
      reason: form.reason.trim(),
      fund_breakdown: form.fund_breakdown.trim(),
      duration_days: duration,
      status: 'approved',
      approved_at: new Date().toISOString(),
      ends_at: new Date(Date.now() + duration * 86400000).toISOString(),
    });
    setBusy(false);
    if (error) {
      show(error.message, 'error');
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['my-campaigns'] });
    show('Campaign is live! Share the link to start receiving donations.', 'success');
    navigate({ to: '/dashboard/campaigns' });
  }

  const field = (key: keyof typeof form, label: string, extra?: string, type = 'text', required = true) => (
    <div>
      <label className="label">{label}</label>
      <input
        className="input"
        type={type}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        placeholder={extra}
        required={required}
      />
    </div>
  );

  return (
    <DashboardShell title="New Campaign">
      <Link to="/dashboard/campaigns" className="mb-6 inline-flex items-center gap-1.5 text-sm text-charcoal-400 hover:text-emerald-600">
        <ArrowLeft className="h-4 w-4" /> Back to my campaigns
      </Link>

      <form onSubmit={submit} className="max-w-3xl space-y-8">
        <section className="card space-y-4 p-6">
          <h2 className="font-serif text-lg font-semibold text-midnight-700">The basics</h2>
          {field('title', 'Campaign title', 'e.g. Help Aisha Undergo Heart Surgery')}
          <div>
            <label className="label">Summary ({form.summary.length}/160)</label>
            <input
              className="input"
              maxLength={160}
              value={form.summary}
              onChange={(e) => set('summary', e.target.value)}
              placeholder="One or two sentences that capture the need"
              required
            />
          </div>
          <div>
            <label className="label">The full story</label>
            <textarea
              className="input min-h-40"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Who needs help, what happened, and what life looks like without support. Honest detail builds trust."
              required
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              <option value="">Choose a category…</option>
              {(categories ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-serif text-lg font-semibold text-midnight-700">Beneficiary &amp; location</h2>
          {field('beneficiary_name', 'Beneficiary full name', 'Who receives the funds')}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Relationship to you</label>
              <select className="input" value={form.beneficiary_relationship} onChange={(e) => set('beneficiary_relationship', e.target.value)}>
                {RELATIONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="label">County</label>
              <select className="input" value={form.county} onChange={(e) => set('county', e.target.value)}>
                {COUNTIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          {field('location', 'Town / estate', 'e.g. Kibera, Nairobi')}
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-serif text-lg font-semibold text-midnight-700">Goal &amp; media</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {field('target_amount', 'Target amount (KES)', 'e.g. 800000', 'number')}
            <div>
              <label className="label">Duration</label>
              <select className="input" value={form.duration_days} onChange={(e) => set('duration_days', e.target.value)}>
                {['15', '30', '45', '60'].map((d) => <option key={d} value={d}>{d} days</option>)}
              </select>
            </div>
          </div>
          {field('video_url', 'Video link (optional)', 'YouTube or Vimeo link', 'url', false)}
          <div>
            <label className="label">Cover image <span className="text-red-500">*</span></label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ivory-400 bg-ivory-50 p-6 transition hover:border-emerald-400 hover:bg-ivory-100">
              <UploadCloud className="h-8 w-8 text-charcoal-300" />
              <span className="text-sm text-charcoal-400">
                {coverFile ? coverFile.name : 'Click to upload or drag an image here'}
              </span>
              <span className="text-xs text-charcoal-300">JPEG, PNG, WebP — max 5 MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setCoverFile(file);
                  if (file) setCoverPreview(URL.createObjectURL(file));
                  else setCoverPreview('');
                }}
              />
            </label>
            {coverPreview && (
              <img src={coverPreview} alt="Cover preview" className="mt-3 h-44 w-full rounded-lg object-cover" />
            )}
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-serif text-lg font-semibold text-midnight-700">Trust building</h2>
          <div>
            <label className="label">Why you need this help</label>
            <textarea
              className="input min-h-24"
              value={form.reason}
              onChange={(e) => set('reason', e.target.value)}
              placeholder="Explain plainly why this campaign exists and why now."
              required
            />
          </div>
          <div>
            <label className="label">How the funds will be used</label>
            <textarea
              className="input min-h-24"
              value={form.fund_breakdown}
              onChange={(e) => set('fund_breakdown', e.target.value)}
              placeholder="Break down the costs, e.g. Hospital bill KES 500,000; transport KES 60,000; aftercare KES 40,000."
              required
            />
          </div>
        </section>

        <div className={classnames('flex justify-end gap-3')}>
          <button type="button" className="btn-secondary" onClick={() => navigate({ to: '/dashboard/campaigns' })}>
            Cancel
          </button>
          <button className="btn-primary" disabled={busy}>
            {busy ? 'Uploading & submitting…' : 'Submit for review'}
          </button>
        </div>
      </form>
    </DashboardShell>
  );
}
