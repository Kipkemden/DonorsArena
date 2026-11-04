import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SiteLayout } from '@/components/SiteLayout';
import type { PlatformSettings } from '@/lib/types';
import { BookOpen, CreditCard, UploadCloud, Wallet, BadgeCheck, ShieldCheck, Mail, Phone, ArrowRight } from 'lucide-react';

export const Route = createFileRoute('/help')({
  head: () => ({
    meta: [
      { title: 'Help Centre — Donors Arena' },
      { name: 'description', content: 'Get help with donating, fundraising, withdrawals, verification and account safety on Donors Arena.' },
      { property: 'og:title', content: 'Help Centre — Donors Arena' },
      { property: 'og:description', content: 'Get help with donating, fundraising, withdrawals, verification and account safety on Donors Arena.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: HelpPage,
});

function HelpPage() {
  const { data: settings } = useQuery({
    queryKey: ['platform-settings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('platform_settings').select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data as PlatformSettings | null;
    },
  });

  const topics = [
    { icon: BookOpen, title: 'Getting started', text: 'Create an account, complete your profile and understand roles on Donors Arena.', to: '/faqs' },
    { icon: CreditCard, title: 'Donating', text: 'M-Pesa, card and bank donations, receipts, anonymous giving and refunds.', to: '/faqs' },
    { icon: UploadCloud, title: 'Fundraising', text: 'Create a campaign that gets approved — storytelling, photos and documents.', to: '/guidelines' },
    { icon: Wallet, title: 'Withdrawals', text: 'How the 10% withdrawal fee works and how payouts are reviewed.', to: '/faqs' },
    { icon: BadgeCheck, title: 'Verification', text: 'What documents we ask for and how long review takes.', to: '/trust-safety' },
    { icon: ShieldCheck, title: 'Trust & Safety', text: 'How we protect donors and how to report a concern.', to: '/trust-safety' },
  ];

  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app text-center">
          <p className="eyebrow text-gold-300">Support</p>
          <h1 className="section-title mt-3 text-white">Help Centre</h1>
          <p className="mx-auto mt-3 max-w-xl text-ivory-100/75">
            Answers on every part of giving and fundraising. Can't find what you
            need? Our team replies within one working day.
          </p>
        </div>
      </header>

      <main className="container-app py-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <Link key={t.title} to={t.to} className="card group p-6 transition-all hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white">
                <t.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-base font-semibold text-midnight-700 group-hover:text-emerald-600">{t.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{t.text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-emerald-600">
                Browse articles <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>

        <section className="card mt-12 flex flex-col items-center gap-6 p-10 text-center md:flex-row md:text-left">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white">
            <Mail className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <h2 className="font-serif text-xl font-semibold text-midnight-700">Still need help?</h2>
            <p className="mt-1 text-sm text-charcoal-400">
              Reach our support team directly — we're here Monday to Saturday, 8am–6pm EAT.
            </p>
          </div>
          <div className="space-y-1 text-sm">
            <p className="flex items-center gap-2 font-medium text-charcoal-500">
              <Mail className="h-4 w-4 text-emerald-500" /> {settings?.support_email ?? 'support@donorsarena.com'}
            </p>
            <p className="flex items-center gap-2 font-medium text-charcoal-500">
              <Phone className="h-4 w-4 text-emerald-500" /> {settings?.support_phone ?? '+254 700 000 000'}
            </p>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}
