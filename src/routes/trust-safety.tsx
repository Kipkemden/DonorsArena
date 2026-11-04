import { createFileRoute, Link } from '@tanstack/react-router';
import { SiteLayout } from '@/components/SiteLayout';
import { BadgeCheck, ShieldCheck, ReceiptText, Eye, Flag } from 'lucide-react';

export const Route = createFileRoute('/trust-safety')({
  head: () => ({
    meta: [
      { title: 'Trust & Safety — Donors Arena' },
      { name: 'description', content: 'How Donors Arena verifies organisers, protects donations and handles reports.' },
      { property: 'og:title', content: 'Trust & Safety — Donors Arena' },
      { property: 'og:description', content: 'How Donors Arena verifies organisers, protects donations and handles reports.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: TrustSafetyPage,
});

function TrustSafetyPage() {
  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">Trust &amp; Safety</p>
          <h1 className="section-title mt-3 text-white">Every campaign verified. Every donation protected.</h1>
          <p className="mt-3 max-w-2xl text-ivory-100/75">
            Generosity deserves protection. Here is exactly how we keep giving safe
            on Donors Arena.
          </p>
        </div>
      </header>

      <main className="container-app space-y-12 py-12">
        <section className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: BadgeCheck,
              title: '1. Organiser verification',
              text: 'Before a campaign goes live, its organiser submits a government ID, a selfie and proof of residence. Organisations add their registration certificate. Our team reviews each submission and approved organisers earn a Verified badge.',
            },
            {
              icon: Eye,
              title: '2. Campaign review',
              text: 'Every campaign is reviewed by a human before it is published — the story, the goal, the photos and the fund breakdown. Campaigns that fail review are rejected with a reason, never silently hidden.',
            },
            {
              icon: ShieldCheck,
              title: '3. Withdrawal review',
              text: 'Money leaves the platform only after a withdrawal request is reviewed and approved. Payouts go to the organiser\'s verified M-Pesa or bank destination, and every decision is recorded in an audit log.',
            },
          ].map((s) => (
            <div key={s.title} className="card p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <s.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-base font-semibold text-midnight-700">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{s.text}</p>
            </div>
          ))}
        </section>

        <section className="card p-8">
          <ReceiptText className="h-8 w-8 text-emerald-500" />
          <h2 className="mt-4 font-serif text-xl font-semibold text-midnight-700">Donor protection</h2>
          <ul className="mt-4 grid gap-3 text-sm leading-relaxed text-charcoal-400 md:grid-cols-2">
            <li>• A unique payment reference and receipt number for every completed donation.</li>
            <li>• Anonymous giving respected everywhere — your name is never shown when you opt out.</li>
            <li>• Donor contact details are never displayed publicly on campaign pages.</li>
            <li>• Campaign comments are visible to everyone, keeping organisers accountable.</li>
            <li>• Failed or suspended campaigns freeze new donations and withdrawals.</li>
            <li>• Session data is stored only in your own browser — we never sell your information.</li>
          </ul>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-2xl border border-gold-200 bg-gold-50 p-10 text-center">
          <Flag className="h-8 w-8 text-gold-600" />
          <h2 className="font-serif text-xl font-semibold text-midnight-700">See something concerning?</h2>
          <p className="max-w-xl text-sm text-charcoal-400">
            Email <span className="font-semibold text-charcoal-500">support@donorsarena.com</span> with the
            campaign link and what concerns you. Our trust &amp; safety team reviews every report and
            can suspend a campaign while it investigates.
          </p>
          <Link to="/campaigns" className="btn-secondary">
            Browse verified campaigns
          </Link>
        </section>
      </main>
    </SiteLayout>
  );
}
