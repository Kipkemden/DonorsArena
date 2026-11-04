import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SiteLayout } from '@/components/SiteLayout';
import { CampaignCard, ProgressBar } from '@/components/CampaignCard';
import { CampaignCardSkeleton } from '@/components/Skeleton';
import { CATEGORIES } from '@/lib/categories';
import { formatMoneyShort, formatMoney, classnames } from '@/lib/utils';
import type { PublicCampaign } from '@/lib/types';
import {
  BadgeCheck,
  ShieldCheck,
  HeartHandshake,
  Smartphone,
  ArrowRight,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  const { data: campaigns, isPending } = useQuery({
    queryKey: ['public-campaigns'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('public_campaigns')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PublicCampaign[];
    },
  });

  const featured = (campaigns ?? []).filter((c) => c.is_featured).slice(0, 4);
  const trending = (campaigns ?? []).filter((c) => !c.is_featured).slice(0, 8);
  const totalRaised = (campaigns ?? []).reduce((s, c) => s + Number(c.total_raised ?? 0), 0);
  const totalDonations = (campaigns ?? []).reduce((s, c) => s + Number(c.donation_count ?? 0), 0);

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ivory-100">
        <div className="container-app grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <span className="eyebrow">Kenya's trusted crowdfunding platform</span>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-midnight-700 sm:text-5xl lg:text-6xl">
              Where Generosity Makes a Difference
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-charcoal-400">
              Raise funds for medical care, education, emergencies and community
              projects — or stand with a family in need. Every campaign verified.
              Every donation protected.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">
                Start Fundraising <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/campaigns" className="btn-secondary">
                Explore Campaigns
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal-400">
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-emerald-500" /> Verified organisers
              </span>
              <span className="inline-flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-emerald-500" /> M-Pesa donations
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" /> Protected withdrawals
              </span>
            </div>
          </div>
          <div className="relative animate-fade-in">
            <img
              src="/images/hero-community.jpg"
              alt="Community volunteers sharing food with a smiling grandmother in Nairobi"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl"
            />
            <div className="absolute -bottom-6 left-6 hidden rounded-2xl border border-ivory-300 bg-white p-4 shadow-lg sm:block">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-300">Raised this month</p>
              <p className="font-serif text-2xl font-semibold text-emerald-600">
                {campaigns ? formatMoneyShort(totalRaised) : '—'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact band */}
      <section className="bg-midnight-700 py-12 text-ivory-100">
        <div className="container-app grid grid-cols-2 gap-8 md:grid-cols-4">
          {[
            { label: 'Raised for good causes', value: campaigns ? formatMoneyShort(totalRaised) : '—' },
            { label: 'Donations made', value: campaigns ? totalDonations.toLocaleString() + '+' : '—' },
            { label: 'Live campaigns', value: campaigns ? String(campaigns.length) : '—' },
            { label: 'Counties reached', value: '20+' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-serif text-3xl font-semibold text-gold-300 sm:text-4xl">{s.value}</p>
              <p className="mt-1 text-sm text-ivory-100/70">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured campaigns */}
      <section className="container-app py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Featured</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-midnight-700">
              Campaigns that need you today
            </h2>
          </div>
          <Link to="/campaigns" className="btn-ghost group">
            View all <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {isPending
            ? Array.from({ length: 4 }).map((_, i) => <CampaignCardSkeleton key={i} />)
            : featured.map((c) => <CampaignCard key={c.id} campaign={c} />)}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-ivory-200/60 py-16">
        <div className="container-app">
          <span className="eyebrow">Causes</span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-midnight-700">
            Give to what moves you
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.slice(0, 8).map((cat) => (
              <Link
                key={cat.slug}
                to="/campaigns"
                search={{ category: cat.slug }}
                className="card group flex items-start gap-4 p-5 transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 transition-colors group-hover:bg-emerald-500 group-hover:text-white">
                  <cat.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-midnight-700 group-hover:text-emerald-600">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal-300">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="container-app py-16">
        <span className="eyebrow">Trending</span>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-midnight-700">
          More ways to help right now
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {isPending
            ? Array.from({ length: 4 }).map((_, i) => <CampaignCardSkeleton key={i} />)
            : trending.slice(0, 4).map((c) => <CampaignCard key={c.id} campaign={c} />)}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-ivory-200/60 py-16">
        <div className="container-app">
          <div className="text-center">
            <span className="eyebrow">How it works</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-midnight-700">
              Three steps to make a difference
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: 'Find a cause',
                text: 'Browse verified campaigns across Kenya — medical care, school fees, funerals, emergencies and community projects.',
              },
              {
                icon: HeartHandshake,
                title: 'Donate in minutes',
                text: 'Give via M-Pesa, card or bank transfer. Donate publicly or anonymously, and receive a receipt for every gift.',
              },
              {
                icon: Sparkles,
                title: 'See the impact',
                text: 'Organisers post updates and photos, so you can follow every shilling to the families it reaches.',
              },
            ].map((s, i) => (
              <div key={s.title} className="card relative p-7">
                <span className="absolute right-6 top-4 font-serif text-5xl font-semibold text-ivory-400">
                  {i + 1}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white">
                  <s.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-midnight-700">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/how-it-works" className="btn-secondary">
              Learn more about the process
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-app py-16">
        <div className="relative overflow-hidden rounded-3xl bg-emerald-600 px-8 py-14 text-center text-white sm:px-16">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-midnight-700/20" />
          <Users className="mx-auto h-10 w-10 text-gold-300" />
          <h2 className="mt-4 font-serif text-3xl font-semibold sm:text-4xl">
            Start your fundraiser today
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-emerald-50">
            It takes minutes to launch a campaign. Reach thousands of Kenyans ready
            to stand with you — verified, protected and free to start.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gold-300 px-6 py-3 text-sm font-semibold text-midnight-700 transition-all hover:bg-gold-400 hover:shadow-lg"
            >
              Start Fundraising <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/trust-safety"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              How we keep giving safe
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
