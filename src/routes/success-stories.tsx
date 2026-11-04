import { createFileRoute, Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SiteLayout } from '@/components/SiteLayout';
import { ProgressBar } from '@/components/CampaignCard';
import { CampaignCardSkeleton } from '@/components/Skeleton';
import { formatMoney, formatMoneyShort, progressPct, initials } from '@/lib/utils';
import type { PublicCampaign } from '@/lib/types';
import { Trophy, ArrowRight, Quote } from 'lucide-react';

export const Route = createFileRoute('/success-stories')({
  head: () => ({
    meta: [
      { title: 'Success Stories — Donors Arena' },
      { name: 'description', content: 'Campaigns that reached their goals thanks to Kenyan generosity — real impact, made possible by donors like you.' },
      { property: 'og:title', content: 'Success Stories — Donors Arena' },
      { property: 'og:description', content: 'Campaigns that reached their goals thanks to Kenyan generosity — real impact, made possible by donors like you.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: SuccessStoriesPage,
});

function SuccessStoriesPage() {
  const { data, isPending } = useQuery({
    queryKey: ['public-campaigns', 'success'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('public_campaigns')
        .select('*')
        .order('donation_count', { ascending: false });
      if (error) throw error;
      return data as PublicCampaign[];
    },
  });

  const ranked = useMemo(() => {
    return [...(data ?? [])].sort(
      (a, b) => progressPct(Number(b.total_raised), Number(b.target_amount)) - progressPct(Number(a.total_raised), Number(a.target_amount))
    );
  }, [data]);

  const spotlight = ranked[0];
  const rest = ranked.slice(1, 7);

  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">Impact</p>
          <h1 className="section-title mt-3 text-white">Success stories</h1>
          <p className="mt-3 max-w-2xl text-ivory-100/75">
            Behind every funded campaign is a family whose burden got lighter.
            These are the goals this community reached together.
          </p>
        </div>
      </header>

      <main className="container-app py-12">
        {isPending ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <CampaignCardSkeleton key={i} />)}
          </div>
        ) : spotlight ? (
          <>
            {/* Spotlight */}
            <section className="card grid overflow-hidden lg:grid-cols-2">
              <img
                src={spotlight.cover_image_url}
                alt={spotlight.title}
                className="h-full min-h-64 w-full object-cover"
              />
              <div className="p-8">
                <span className="badge bg-gold-100 text-gold-700">
                  <Trophy className="h-3.5 w-3.5" /> Top funded story
                </span>
                <h2 className="mt-4 font-serif text-2xl font-semibold text-midnight-700">{spotlight.title}</h2>
                <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-charcoal-400">{spotlight.summary}</p>
                <Quote className="mt-4 h-6 w-6 text-ivory-400" />
                <p className="mt-1 text-sm italic text-charcoal-400">{spotlight.reason}</p>
                <div className="mt-6">
                  <ProgressBar raised={Number(spotlight.total_raised)} target={Number(spotlight.target_amount)} />
                  <div className="mt-2 flex justify-between text-sm">
                    <span className="font-semibold text-emerald-600">
                      {progressPct(Number(spotlight.total_raised), Number(spotlight.target_amount))}% funded
                    </span>
                    <span className="text-charcoal-300">
                      {formatMoneyShort(Number(spotlight.total_raised))} raised from {spotlight.donation_count} supporters
                    </span>
                  </div>
                </div>
                <div className="mt-6 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                    {initials(spotlight.organiser_name ?? 'Anonymous')}
                  </div>
                  <span className="text-sm text-charcoal-400">Organised by {spotlight.organiser_name}</span>
                </div>
                <Link to="/campaign/$slug" params={{ slug: spotlight.slug }} className="btn-primary mt-6">
                  Read the full story <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            {/* More stories */}
            <h2 className="mt-14 font-serif text-2xl font-semibold text-midnight-700">More goals reached</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((c) => {
                const pct = progressPct(Number(c.total_raised), Number(c.target_amount));
                return (
                  <Link key={c.id} to="/campaign/$slug" params={{ slug: c.slug }} className="card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg">
                    <div className="relative h-44 overflow-hidden">
                      <img src={c.cover_image_url} alt={c.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <span className="badge absolute right-3 top-3 bg-emerald-500 text-white">{pct}% funded</span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-serif text-base font-semibold text-midnight-700 group-hover:text-emerald-600">{c.title}</h3>
                      <p className="mt-1 text-xs text-charcoal-300">{formatMoney(Number(c.target_amount))} goal · {c.county}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        ) : (
          <p className="text-center text-charcoal-300">No stories yet — be the first to start a campaign.</p>
        )}

        <section className="mt-16 rounded-3xl bg-emerald-600 px-8 py-12 text-center text-white">
          <h2 className="font-serif text-3xl font-semibold">Your story could be next</h2>
          <p className="mx-auto mt-3 max-w-xl text-emerald-50">
            Thousands of Kenyans are ready to stand with a cause like yours.
          </p>
          <Link to="/register" className="btn-gold mt-6">
            Start Fundraising <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>
    </SiteLayout>
  );
}
