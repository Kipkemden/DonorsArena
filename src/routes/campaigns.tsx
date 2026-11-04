import { createFileRoute } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SiteLayout } from '@/components/SiteLayout';
import { CampaignCard, EmptyState } from '@/components/CampaignCard';
import { CampaignCardSkeleton } from '@/components/Skeleton';
import { CATEGORIES } from '@/lib/categories';
import type { PublicCampaign } from '@/lib/types';
import { Search, Compass, SlidersHorizontal } from 'lucide-react';

export const Route = createFileRoute('/campaigns')({
  validateSearch: (search: Record<string, unknown>) => {
    const out: { category?: string; q?: string; sort?: string } = {};
    if (typeof search['category'] === 'string') out.category = search['category'];
    if (typeof search['q'] === 'string') out.q = search['q'];
    if (typeof search['sort'] === 'string') out.sort = search['sort'];
    return out;
  },
  head: () => ({
    meta: [
      { title: 'Explore Campaigns — Donors Arena' },
      {
        name: 'description',
        content: 'Browse verified fundraising campaigns across Kenya — medical care, education, funerals, emergencies and community projects.',
      },
      { property: 'og:title', content: 'Explore Campaigns — Donors Arena' },
      {
        property: 'og:description',
        content: 'Browse verified fundraising campaigns across Kenya — medical care, education, funerals, emergencies and community projects.',
      },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: CampaignsPage,
});

function CampaignsPage() {
  const { category, q, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [searchText, setSearchText] = useState(q ?? '');

  const { data, isPending } = useQuery({
    queryKey: ['public-campaigns', 'browse'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('public_campaigns')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PublicCampaign[];
    },
  });

  const results = useMemo(() => {
    let list = data ?? [];
    if (category) list = list.filter((c) => c.category_slug === category);
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter(
        (c) => c.title.toLowerCase().includes(needle) || c.summary.toLowerCase().includes(needle)
      );
    }
    if (sort === 'ending') list = list.filter((c) => new Date(c.ends_at).getTime() > Date.now()).sort((a, b) => new Date(a.ends_at).getTime() - new Date(b.ends_at).getTime());
    if (sort === 'funded') list = [...list].sort((a, b) => Number(b.total_raised) - Number(a.total_raised));
    return list;
  }, [data, category, q, sort]);

  function setParam(patch: { category?: string | undefined; q?: string | undefined; sort?: string | undefined }) {
    navigate({
      to: '/campaigns',
      search: (prev) => {
        const next: { category?: string; q?: string; sort?: string } = { ...prev };
        for (const key of ['category', 'q', 'sort'] as const) {
          if (patch[key] === undefined) delete next[key];
          else next[key] = patch[key];
        }
        return next;
      },
      replace: true,
    });
  }

  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">Explore</p>
          <h1 className="section-title mt-3 text-white">Campaigns across Kenya</h1>
          <p className="mt-3 max-w-2xl text-ivory-100/75">
            Every campaign is reviewed before it goes live. Find a cause that moves
            you and stand with the families behind it.
          </p>
        </div>
      </header>

      <main className="container-app py-10">
        {/* Toolbar */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form
              className="relative w-full sm:max-w-sm sm:flex-1"
              onSubmit={(e) => {
                e.preventDefault();
                setParam({ q: searchText || undefined });
              }}
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-300" />
              <input
                className="input pl-10"
                placeholder="Search campaigns…"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </form>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-charcoal-300" />
              <select
                className="input flex-1 sm:w-44 sm:flex-none"
                value={sort ?? ''}
                onChange={(e) => setParam({ sort: e.target.value || undefined })}
              >
                <option value="">Newest first</option>
                <option value="ending">Ending soon</option>
                <option value="funded">Most funded</option>
              </select>
            </div>
          </div>
          {/* Category chips: swipeable strip on mobile, wrapping row on larger screens */}
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            <button
              onClick={() => setParam({ category: undefined })}
              className={classnames(
                'inline-flex shrink-0 items-center rounded-full border px-4 py-2.5 text-sm font-medium transition-colors sm:py-2',
                !category ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200'
              )}
            >
              All causes
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setParam({ category: cat.slug })}
                className={classnames(
                  'inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-medium transition-colors sm:py-2',
                  category === cat.slug ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-ivory-400 bg-white text-charcoal-400 hover:bg-ivory-200'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
          <p className="text-sm text-charcoal-300">
            {isPending ? 'Loading campaigns…' : `${results.length} campaign${results.length === 1 ? '' : 's'} found`}
          </p>
        </div>

        {/* Results */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isPending
            ? Array.from({ length: 8 }).map((_, i) => <CampaignCardSkeleton key={i} />)
            : results.map((c) => <CampaignCard key={c.id} campaign={c} />)}
        </div>
        {!isPending && results.length === 0 && (
          <EmptyState
            icon={Compass}
            title="No campaigns match your filters"
            description="Try a different category or search term — or be the first to start a campaign like this."
            action={
              <a href="/register" className="btn-primary">
                Start a fundraiser
              </a>
            }
          />
        )}
      </main>
    </SiteLayout>
  );
}

import { classnames } from '@/lib/utils';
