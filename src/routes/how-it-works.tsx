import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SiteLayout } from '@/components/SiteLayout';
import { Skeleton } from '@/components/Skeleton';
import { formatMoney } from '@/lib/utils';
import { BadgeCheck, Search, HeartHandshake, UploadCloud, Banknote, ShieldCheck, Wallet, ArrowRight } from 'lucide-react';
import type { PlatformSettings } from '@/lib/types';

export const Route = createFileRoute('/how-it-works')({
  head: () => ({
    meta: [
      { title: 'How It Works — Donors Arena' },
      { name: 'description', content: 'How Donors Arena fundraising works for organisers and donors — verification, donations and withdrawals explained.' },
      { property: 'og:title', content: 'How It Works — Donors Arena' },
      { property: 'og:description', content: 'How Donors Arena fundraising works for organisers and donors — verification, donations and withdrawals explained.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  const { data: settings } = useQuery({
    queryKey: ['platform-settings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('platform_settings').select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data as PlatformSettings | null;
    },
  });

  const activationFee = Number(settings?.activation_fee ?? 500);
  const withdrawalRate = Number(settings?.withdrawal_fee_rate ?? 0.1);

  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">The process</p>
          <h1 className="section-title mt-3 text-white">How Donors Arena works</h1>
          <p className="mt-3 max-w-2xl text-ivory-100/75">
            From a first draft campaign to money reaching the family that needs it —
            here is the full journey, with every safeguard along the way.
          </p>
        </div>
      </header>

      <main className="container-app space-y-16 py-14">
        {/* For organisers */}
        <section>
          <h2 className="font-serif text-2xl font-semibold text-midnight-700">For organisers</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                icon: UploadCloud,
                title: '1. Create your campaign',
                text: 'Tell the story honestly: who needs help, why, and how funds will be used. Add photos, a goal and a timeline.',
              },
              {
                icon: BadgeCheck,
                title: '2. Get verified & approved',
                text: 'Our team reviews your identity documents and story — typically within 48 hours — before the campaign goes live.',
              },
              {
                icon: HeartHandshake,
                title: '3. Receive donations',
                text: 'Supporters give via M-Pesa, card or bank transfer. You see every donation in your dashboard in real time.',
              },
              {
                icon: Wallet,
                title: '4. Withdraw funds',
                text: 'Request a withdrawal to your M-Pesa or bank account. Our team reviews each request before the payout is released.',
              },
            ].map((s) => (
              <div key={s.title} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-base font-semibold text-midnight-700">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* For donors */}
        <section>
          <h2 className="font-serif text-2xl font-semibold text-midnight-700">For donors</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: '1. Browse verified campaigns',
                text: 'Every live campaign has passed identity checks. Look for the “Verified” badge next to an organiser\'s name.',
              },
              {
                icon: HeartHandshake,
                title: '2. Donate in minutes',
                text: 'Choose an amount, give with M-Pesa, card or bank transfer, and optionally donate anonymously.',
              },
              {
                icon: ShieldCheck,
                title: '3. Follow the impact',
                text: 'Receive a receipt for every donation and follow progress through organiser updates and photos.',
              },
            ].map((s) => (
              <div key={s.title} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-100 text-gold-600">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-base font-semibold text-midnight-700">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Fees */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="card p-8">
            <Banknote className="h-8 w-8 text-emerald-500" />
            <h2 className="mt-4 font-serif text-xl font-semibold text-midnight-700">Simple, transparent fees</h2>
            <ul className="mt-4 space-y-3 text-sm text-charcoal-400">
              <li className="flex justify-between border-b border-ivory-300 pb-3">
                <span>One-time organiser activation fee</span>
                <span className="font-semibold text-charcoal-500">{formatMoney(activationFee)}</span>
              </li>
              <li className="flex justify-between border-b border-ivory-300 pb-3">
                <span>Platform fee on withdrawals</span>
                <span className="font-semibold text-charcoal-500">{(withdrawalRate * 100).toFixed(0)}% of the amount</span>
              </li>
              <li className="flex justify-between">
                <span>Donation fee for donors</span>
                <span className="font-semibold text-charcoal-500">None — 100% of your gift is recorded</span>
              </li>
            </ul>
            <p className="mt-4 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs leading-relaxed text-emerald-700">
              💚 <span className="font-semibold">The activation fee is not revenue for us.</span> It is added as a donation to the Donors Arena Community Fund and goes directly to supporting other fundraisers on the platform.
            </p>
          </div>
          <div className="rounded-2xl bg-midnight-700 p-8 text-ivory-100">
            <ShieldCheck className="h-8 w-8 text-emerald-300" />
            <h2 className="mt-4 font-serif text-xl font-semibold">Trust, built in</h2>
            <ul className="mt-4 space-y-3 text-sm text-ivory-100/80">
              <li>• Identity verification before any campaign goes live</li>
              <li>• Human review of every withdrawal request</li>
              <li>• Receipts issued for every completed donation</li>
              <li>• Audit trail of all admin decisions</li>
              <li>• Report any campaign to our trust &amp; safety team</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-gold">
                Start fundraising <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/campaigns" className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
                Donate to a campaign
              </Link>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}
