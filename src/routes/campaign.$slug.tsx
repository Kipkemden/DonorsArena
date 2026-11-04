import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SiteLayout } from '@/components/SiteLayout';
import { ProgressBar, EmptyState, VerificationBadge } from '@/components/CampaignCard';
import { Skeleton } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { categoryIcon } from '@/lib/categories';
import {
  formatMoney,
  formatMoneyShort,
  formatDate,
  timeAgo,
  daysRemaining,
  progressPct,
  generateReference,
  initials,
  classnames,
} from '@/lib/utils';
import type { PublicCampaign, PublicDonation, CampaignComment, CampaignUpdate } from '@/lib/types';
import { Link } from '@tanstack/react-router';
import {
  MapPin,
  Users,
  Clock,
  Share2,
  CheckCircle2,
  Heart,
  MessageCircle,
  Sparkles,
  Flag,
  ChevronRight,
  Facebook,
  Twitter,
} from 'lucide-react';

export const Route = createFileRoute('/campaign/$slug')({
  head: () => ({
    meta: [
      { title: 'Campaign — Donors Arena' },
      { name: 'description', content: 'Support a verified fundraising campaign on Donors Arena.' },
      { property: 'og:title', content: 'Campaign — Donors Arena' },
      { property: 'og:description', content: 'Support a verified fundraising campaign on Donors Arena.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: CampaignDetailPage,
});

function CampaignDetailPage() {
  const { slug } = Route.useParams();
  const { user, profile, role } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();

  const { data: campaign, isPending, isError } = useQuery({
    queryKey: ['public-campaign', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('public_campaigns')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      if (error) throw error;
      return data as PublicCampaign | null;
    },
  });

  const { data: updates } = useQuery({
    queryKey: ['campaign-updates', campaign?.id],
    enabled: !!campaign,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaign_updates')
        .select('*')
        .eq('campaign_id', campaign!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as CampaignUpdate[];
    },
  });

  const { data: donations } = useQuery({
    queryKey: ['campaign-donations', campaign?.id],
    enabled: !!campaign,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('public_donations')
        .select('*')
        .eq('campaign_id', campaign!.id)
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data as PublicDonation[];
    },
  });

  const { data: comments } = useQuery({
    queryKey: ['campaign-comments', campaign?.id],
    enabled: !!campaign,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaign_comments')
        .select('*')
        .eq('campaign_id', campaign!.id)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as CampaignComment[];
    },
  });

  // Sticky donate bar state — declared before any conditional return so hook order stays stable.
  const [donateBarHidden, setDonateBarHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById('donate-card');
    if (!target) return;
    let cardVisible = false;
    let nearBottom = false;
    const update = () => setDonateBarHidden(cardVisible || nearBottom);
    const observer = new IntersectionObserver(
      (entries) => {
        cardVisible = entries[0]?.isIntersecting ?? false;
        update();
      },
      { threshold: 0.15 }
    );
    observer.observe(target);
    const onScroll = () => {
      nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 140;
      update();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [campaign?.id]);

  if (isPending) {
    return (
      <SiteLayout>
        <main className="container-app py-10">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        </main>
      </SiteLayout>
    );
  }

  if (isError || !campaign) {
    return (
      <SiteLayout>
        <main className="container-app py-16">
          <EmptyState
            icon={Flag}
            title="Campaign not found"
            description="This campaign doesn't exist or is no longer live."
            action={
              <Link to="/campaigns" className="btn-primary">
                Explore campaigns
              </Link>
            }
          />
        </main>
      </SiteLayout>
    );
  }

  const Icon = categoryIcon(campaign.category_slug ?? '');
  const raised = Number(campaign.total_raised ?? 0);
  const target = Number(campaign.target_amount);
  const pct = progressPct(raised, target);
  const remaining = daysRemaining(campaign.ends_at);
  const isOrganiserHere = role === 'organiser' && user?.id === campaign.organiser_id;

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    show('Link copied to clipboard', 'success');
  };
  const scrollToDonate = () =>
    document.getElementById('donate-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <SiteLayout>
      <main className="container-app py-6 sm:py-10">
        {/* Breadcrumb */}
        <nav className="mb-6 flex min-w-0 items-center gap-1.5 text-sm text-charcoal-300">
          <Link to="/campaigns" className="shrink-0 hover:text-emerald-600">Campaigns</Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 truncate text-charcoal-400">{campaign.title}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-3">
          {/* Main column */}
          <div className="min-w-0 lg:col-span-2">
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src={campaign.cover_image_url}
                alt={campaign.title}
                className="aspect-[16/9] w-full object-cover"
              />
              <span className="badge absolute left-4 top-4 bg-midnight-700/90 text-ivory-100 backdrop-blur-sm">
                <Icon className="h-3.5 w-3.5 text-emerald-300" />
                {campaign.category_name ?? 'Other'}
              </span>
            </div>

            <h1 className="mt-6 font-serif text-3xl font-semibold text-midnight-700 sm:text-4xl">
              {campaign.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-charcoal-400">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                  {initials(campaign.organiser_name ?? 'Anonymous')}
                </div>
                <div>
                  <span className="font-medium text-charcoal-500">{campaign.organiser_name ?? 'Anonymous'}</span>
                  <VerificationBadge status={(campaign.organiser_verification ?? 'unverified') as never} />
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-charcoal-300" />
                {campaign.county}, Kenya · {campaign.location}
              </span>
            </div>

            {/* Donation card sits right under the title on mobile */}
            <div id="donate-card" className="mt-6 scroll-mt-20 lg:hidden">
              <DonateCard campaign={campaign} />
              <div className="mt-3 flex gap-2">
                <button onClick={copyLink} className="btn-secondary flex-1">
                  <Share2 className="h-4 w-4" /> Copy link
                </button>
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(campaign.title + ' ' + window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-3"
                  aria-label="Share on WhatsApp"
                >
                  {/* WhatsApp icon via SVG */}
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(campaign.title)}&url=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-3"
                  aria-label="Share on X / Twitter"
                >
                  <Twitter className="h-4 w-4" />
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-3"
                  aria-label="Share on Facebook"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="mt-8 space-y-8 sm:mt-10">
              <section>
                <h2 className="font-serif text-xl font-semibold text-midnight-700">The Story</h2>
                <div className="mt-3 space-y-4 leading-relaxed text-charcoal-400">
                  {campaign.description.split(/\n{2,}|\n/).filter(Boolean).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>

              <section className="card p-6">
                <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-midnight-700">
                  <Heart className="h-5 w-5 text-emerald-500" /> Why we need your help
                </h3>
                <p className="mt-3 leading-relaxed text-charcoal-400">{campaign.reason}</p>
              </section>

              <section className="card p-6">
                <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-midnight-700">
                  <Sparkles className="h-5 w-5 text-gold-400" /> How the funds will be used
                </h3>
                <p className="mt-3 leading-relaxed text-charcoal-400">{campaign.fund_breakdown}</p>
              </section>

              <section className="card p-6">
                <h3 className="font-serif text-lg font-semibold text-midnight-700">Beneficiary</h3>
                <p className="mt-3 text-charcoal-400">
                  <span className="font-semibold text-charcoal-500">{campaign.beneficiary_name}</span>
                  {' '}— {campaign.beneficiary_relationship}
                </p>
              </section>

              {updates && updates.length > 0 && (
                <section>
                  <h2 className="font-serif text-xl font-semibold text-midnight-700">Updates</h2>
                  <ol className="mt-4 space-y-4 border-l-2 border-ivory-300 pl-6">
                    {updates.map((u) => (
                      <li key={u.id} className="relative">
                        <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-ivory-100 bg-emerald-500" />
                        <p className="text-xs text-charcoal-300">{formatDate(u.created_at)}</p>
                        <h4 className="mt-1 font-serif font-semibold text-midnight-700">{u.title}</h4>
                        <p className="mt-1 text-sm leading-relaxed text-charcoal-400">{u.content}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Donors */}
              <section>
                <h2 className="font-serif text-xl font-semibold text-midnight-700">
                  Supporters ({donations?.length ?? 0})
                </h2>
                <div className="mt-4 space-y-3">
                  {(donations ?? []).map((d) => (
                    <div key={d.id} className="card flex items-center gap-4 p-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                        {d.is_anonymous ? '?' : initials(d.donor_name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-charcoal-500">
                          {d.is_anonymous ? 'Anonymous' : d.donor_name}
                          <span className="ml-2 text-xs text-charcoal-300">{timeAgo(d.created_at)}</span>
                        </p>
                        {d.comment && <p className="mt-0.5 truncate text-sm text-charcoal-300">“{d.comment}”</p>}
                      </div>
                      <span className="font-serif font-semibold text-emerald-600">
                        {formatMoneyShort(Number(d.amount))}
                      </span>
                    </div>
                  ))}
                  {donations?.length === 0 && (
                    <p className="text-sm text-charcoal-300">Be the first supporter of this campaign.</p>
                  )}
                </div>
              </section>

              {/* Comments */}
              <section>
                <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-midnight-700">
                  <MessageCircle className="h-5 w-5 text-emerald-500" /> Well-wishers
                </h2>
                <CommentForm
                  campaignId={campaign.id}
                  signedInName={user ? (profile?.full_name ?? 'Supporter') : null}
                  isOrganiser={isOrganiserHere}
                  onPosted={() => queryClient.invalidateQueries({ queryKey: ['campaign-comments', campaign.id] })}
                />
                <div className="mt-5 space-y-4">
                  {(comments ?? []).map((c) => (
                    <div key={c.id} className={classnames('rounded-xl border p-4', c.is_organiser ? 'border-emerald-200 bg-emerald-50/60' : 'border-ivory-300 bg-white')}>
                      <div className="flex items-center gap-2.5">
                        <div className={classnames('flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold', c.is_organiser ? 'bg-emerald-500 text-white' : 'bg-ivory-300 text-charcoal-500')}>
                          {initials(c.author_name)}
                        </div>
                        <span className="text-sm font-medium text-charcoal-500">{c.author_name}</span>
                        {c.is_organiser && <span className="badge bg-emerald-100 text-emerald-700">Organiser</span>}
                        <span className="text-xs text-charcoal-300">{timeAgo(c.created_at)}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{c.content}</p>
                    </div>
                  ))}
                  {comments?.length === 0 && (
                    <p className="text-sm text-charcoal-300">No messages yet — leave the first word of encouragement.</p>
                  )}
                </div>
              </section>
            </div>
          </div>

          {/* Sticky donate column (desktop only — mobile gets the card near the top) */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <DonateCard campaign={campaign} />
              <div className="mt-3 flex gap-2">
                <button onClick={copyLink} className="btn-secondary flex-1">
                  <Share2 className="h-4 w-4" /> Copy link
                </button>
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(campaign.title + ' ' + window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-3"
                  aria-label="Share on WhatsApp"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(campaign.title)}&url=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-3"
                  aria-label="Share on X / Twitter"
                >
                  <Twitter className="h-4 w-4" />
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-3"
                  aria-label="Share on Facebook"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              </div>
              <p className="mt-3 text-center text-xs text-charcoal-300">
                Report a concern: support@donorsarena.com
              </p>
            </div>
          </div>
        </div>
        {/* Sticky donate bar (mobile only) */}
        {!donateBarHidden && (
          <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-ivory-300 bg-white/95 shadow-[0_-6px_24px_rgba(16,28,44,0.10)] backdrop-blur-md lg:hidden">
            <div className="container-app flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-midnight-700">
                  {formatMoneyShort(raised)}{' '}
                  <span className="font-normal text-charcoal-300">raised · {pct}% funded</span>
                </p>
                <ProgressBar raised={raised} target={target} className="mt-1.5 h-1.5" />
              </div>
              <button onClick={scrollToDonate} className="btn-primary shrink-0 px-6">
                Donate
              </button>
            </div>
          </div>
        )}
      </main>
    </SiteLayout>
  );
}

function CommentForm({
  campaignId,
  signedInName,
  isOrganiser,
  onPosted,
}: {
  campaignId: string;
  signedInName: string | null;
  isOrganiser: boolean;
  onPosted: () => void;
}) {
  const { show } = useToast();
  const [name, setName] = useState(signedInName ?? '');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    const author = signedInName ?? name.trim();
    if (!author) {
      show('Please add your name to comment', 'error');
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('campaign_comments').insert({
      campaign_id: campaignId,
      author_name: author,
      content: content.trim(),
      is_organiser: isOrganiser,
    });
    setBusy(false);
    if (error) {
      show(error.message, 'error');
      return;
    }
    setContent('');
    show('Message posted — thank you for the encouragement!', 'success');
    onPosted();
  }

  return (
    <form onSubmit={submit} className="card mt-4 space-y-3 p-4">
      {!signedInName && (
        <input
          className="input"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      )}
      <textarea
        className="input min-h-20"
        placeholder="Write a word of encouragement…"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <button className="btn-primary" disabled={busy}>
        {busy ? 'Posting…' : 'Post message'}
      </button>
    </form>
  );
}

function DonateCard({ campaign }: { campaign: PublicCampaign }) {
  const { user, profile } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState<number>(1000);
  const [custom, setCustom] = useState('');
  const [name, setName] = useState(profile?.full_name ?? '');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [method, setMethod] = useState<'mpesa' | 'card' | 'bank_transfer'>('mpesa');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ reference: string; receipt: string } | null>(null);
  const [waitingPayment, setWaitingPayment] = useState<{
    transaction_request_id: string;
    donation_id: string;
  } | null>(null);
  const [maxPollsReached, setMaxPollsReached] = useState(false);
  const pollCountRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const raised = Number(campaign.total_raised ?? 0);
  const target = Number(campaign.target_amount);
  const pct = progressPct(raised, target);
  const remaining = daysRemaining(campaign.ends_at);
  const finalAmount = custom ? Number(custom) : amount;

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Start polling when waitingPayment is set
  useEffect(() => {
    if (!waitingPayment) return;

    pollCountRef.current = 0;
    setMaxPollsReached(false);

    const poll = async () => {
      pollCountRef.current += 1;

      if (pollCountRef.current > 10) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setMaxPollsReached(true);
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke('check-payment-status', {
          body: {
            transaction_request_id: waitingPayment.transaction_request_id,
            donation_id: waitingPayment.donation_id,
          },
        });

        if (error) return; // keep polling on transient errors

        if (data?.status === 'completed') {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setWaitingPayment(null);
          setReceipt({ reference: waitingPayment.transaction_request_id, receipt: data.receipt ?? '' });
          queryClient.invalidateQueries({ queryKey: ['public-campaign', campaign.slug] });
          queryClient.invalidateQueries({ queryKey: ['campaign-donations', campaign.id] });
          queryClient.invalidateQueries({ queryKey: ['public-campaigns'] });
        } else if (data?.status === 'failed' || data?.status === 'cancelled') {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setWaitingPayment(null);
          setBusy(false);
          show('Payment failed or cancelled. Please try again.', 'error');
        }
        // 'pending' → keep waiting
      } catch {
        // transient — keep polling
      }
    };

    // First poll immediately, then every 5 seconds
    poll();
    intervalRef.current = setInterval(poll, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [waitingPayment]); // eslint-disable-line react-hooks/exhaustive-deps

  const checkStatusManually = async () => {
    if (!waitingPayment) return;
    try {
      const { data, error } = await supabase.functions.invoke('check-payment-status', {
        body: {
          transaction_request_id: waitingPayment.transaction_request_id,
          donation_id: waitingPayment.donation_id,
        },
      });
      if (error) {
        show('Could not check status. Please wait.', 'error');
        return;
      }
      if (data?.status === 'completed') {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setWaitingPayment(null);
        setReceipt({ reference: waitingPayment.transaction_request_id, receipt: data.receipt ?? '' });
        queryClient.invalidateQueries({ queryKey: ['public-campaign', campaign.slug] });
        queryClient.invalidateQueries({ queryKey: ['campaign-donations', campaign.id] });
        queryClient.invalidateQueries({ queryKey: ['public-campaigns'] });
      } else if (data?.status === 'failed' || data?.status === 'cancelled') {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setWaitingPayment(null);
        setBusy(false);
        show('Payment failed or cancelled. Please try again.', 'error');
      } else {
        show('Payment still pending. Please complete on your phone.', 'info');
      }
    } catch {
      show('Could not check status. Please wait.', 'error');
    }
  };

  async function donate(e: React.FormEvent) {
    e.preventDefault();
    if (!finalAmount || finalAmount <= 0) {
      show('Choose a donation amount', 'error');
      return;
    }
    if (!anonymous && !name.trim()) {
      show('Add your name, or donate anonymously', 'error');
      return;
    }
    if (method === 'mpesa' && !phone.trim()) {
      show('Enter your M-Pesa phone number', 'error');
      return;
    }
    setBusy(true);
    const reference = generateReference('DA');

    // 1. Insert donation row with status='pending'
    const { data: donation, error } = await supabase
      .from('donations')
      .insert({
        campaign_id: campaign.id,
        donor_id: user?.id ?? null,
        donor_name: anonymous ? 'Anonymous' : name.trim(),
        is_anonymous: anonymous,
        donor_email: email || null,
        donor_phone: phone || null,
        amount: finalAmount,
        currency: 'KES',
        payment_method: method,
        payment_reference: reference,
        status: 'pending',
      })
      .select('id')
      .single();

    if (error || !donation) {
      setBusy(false);
      show(error?.message ?? 'Donation failed', 'error');
      return;
    }

    // 2. Initiate payment via edge function (M-Pesa STK Push)
    const { data: paywaveData, error: fnError } = await supabase.functions.invoke('initiate-payment', {
      body: {
        campaign_id: campaign.id,
        donor_name: anonymous ? 'Anonymous' : name.trim(),
        donor_phone: phone,
        amount: finalAmount,
        donor_email: email || undefined,
        is_anonymous: anonymous,
        donation_id: donation.id,
      },
    });

    if (fnError || paywaveData?.ResponseCode !== '0') {
      // Mark the donation as failed
      await supabase.from('donations').update({ status: 'failed' }).eq('id', donation.id);
      setBusy(false);
      show(paywaveData?.errorMessage ?? fnError?.message ?? 'Payment initiation failed. Please try again.', 'error');
      return;
    }

    // 3. STK Push sent — show waiting modal and start polling
    setBusy(false);
    setWaitingPayment({
      transaction_request_id: paywaveData.transaction_request_id,
      donation_id: donation.id,
    });
  }

  return (
    <>
      <div className="card p-6">
        <div className="flex items-end justify-between">
          <span className="font-serif text-2xl font-semibold text-midnight-700">{formatMoneyShort(raised)}</span>
          <span className="text-sm text-charcoal-300">of {formatMoney(target)}</span>
        </div>
        <ProgressBar raised={raised} target={target} className="mt-3" />
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-charcoal-400">
          <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-charcoal-300" /> {campaign.donation_count ?? 0} supporters</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-charcoal-300" /> {remaining > 0 ? `${remaining} days left` : 'Ended'}</span>
          <span className="font-semibold text-emerald-600">{pct}% funded</span>
        </div>

        <form onSubmit={donate} className="mt-5 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[500, 1000, 2500, 5000, 10000, 25000].map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setAmount(a);
                  setCustom('');
                }}
                className={classnames(
                  'rounded-lg border py-3 text-sm font-semibold transition-colors',
                  !custom && amount === a
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-100'
                )}
              >
                {a >= 1000 ? `${a / 1000}K` : a}
              </button>
            ))}
          </div>
          <input
            className="input"
            type="number"
            min={50}
            placeholder="Custom amount (KES)"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
          {!user && (
            <input
              className="input"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            className="input"
            type="email"
            placeholder="Email (for your receipt)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="input"
            placeholder="Phone (e.g. 07XX XXX XXX)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <select className="input" value={method} onChange={(e) => setMethod(e.target.value as never)}>
            <option value="mpesa">M-Pesa</option>
            <option value="card">Card</option>
            <option value="bank_transfer">Bank transfer</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-charcoal-400">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="h-4 w-4 rounded border-charcoal-200 accent-emerald-500"
            />
            Give anonymously
          </label>
          <button className="btn-gold w-full" disabled={busy}>
            {busy ? 'Processing…' : `Donate ${formatMoney(finalAmount || 0)}`}
          </button>
        </form>
      </div>

      {/* Waiting for payment modal */}
      <Modal open={!!waitingPayment} onClose={() => {}} title="Waiting for payment">
        <div className="text-center">
          {maxPollsReached ? (
            <>
              <p className="text-sm text-charcoal-400">
                Payment not confirmed after checking 10 times. If you completed payment, it will
                reflect shortly.
              </p>
              <button
                className="btn-primary mt-5 w-full"
                onClick={() => {
                  setWaitingPayment(null);
                  setMaxPollsReached(false);
                  setBusy(false);
                }}
              >
                Done
              </button>
            </>
          ) : (
            <>
              {/* Spinner */}
              <svg
                className="mx-auto h-14 w-14 animate-spin text-emerald-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <p className="mt-4 text-sm font-medium text-charcoal-500">
                STK Push sent to your phone. Enter your M-Pesa PIN to complete.
              </p>
              <p className="mt-1 text-xs text-charcoal-300">
                Checking automatically every 5 seconds…
              </p>
              <button className="btn-secondary mt-5 w-full" onClick={checkStatusManually}>
                Check Status
              </button>
            </>
          )}
        </div>
      </Modal>

      {/* Receipt modal */}
      <Modal open={!!receipt} onClose={() => setReceipt(null)} title="Thank you!">
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h4 className="mt-3 font-serif text-xl font-semibold text-midnight-700">
            Thank you for your generosity!
          </h4>
          <p className="mt-2 text-sm text-charcoal-400">
            Your donation to <span className="font-medium text-charcoal-500">{campaign.title}</span> has been recorded.
          </p>
          <div className="mt-4 space-y-1.5 rounded-lg bg-ivory-100 p-4 text-sm">
            <p className="flex justify-between">
              <span className="text-charcoal-300">Amount</span>
              <span className="font-semibold text-charcoal-500">{formatMoney(finalAmount)}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-charcoal-300">M-Pesa receipt</span>
              <span className="font-mono text-xs text-charcoal-500">{receipt?.receipt}</span>
            </p>
          </div>
          <button className="btn-primary mt-5 w-full" onClick={() => setReceipt(null)}>
            Done
          </button>
        </div>
      </Modal>
    </>
  );
}
