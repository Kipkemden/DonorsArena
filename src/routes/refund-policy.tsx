import { createFileRoute, Link } from '@tanstack/react-router';
import { SiteLayout } from '@/components/SiteLayout';
import { Mail, Clock, RefreshCcw, ShieldAlert } from 'lucide-react';

export const Route = createFileRoute('/refund-policy')({
  head: () => ({
    meta: [
      { title: 'Refund Policy — Donors Arena' },
      { name: 'description', content: 'When and how donations on Donors Arena can be refunded.' },
      { property: 'og:title', content: 'Refund Policy — Donors Arena' },
      { property: 'og:description', content: 'When and how donations on Donors Arena can be refunded.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: RefundPolicyPage,
});

function RefundPolicyPage() {
  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">Legal</p>
          <h1 className="section-title mt-3 text-white">Refund Policy</h1>
          <p className="mt-2 text-sm text-ivory-100/60">Last updated: 3 November 2026</p>
        </div>
      </header>

      <main className="container-app max-w-3xl space-y-10 py-12">
        <section className="card p-7">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-midnight-700">
            <ShieldAlert className="h-5 w-5 text-emerald-500" /> The general rule
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-400">
            Donations are voluntary gifts to a cause and are generally final. Because
            funds are held for, and often already applied to, the beneficiary's needs,
            we cannot guarantee refunds once a donation has been completed and
            withdrawn by the organiser.
          </p>
        </section>

        <section className="card p-7">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-midnight-700">
            <Clock className="h-5 w-5 text-emerald-500" /> Accidental donations — 48-hour window
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-400">
            If you donated in error (wrong amount or wrong campaign), email
            support@donorsarena.com within 48 hours of the donation with your payment
            reference and receipt number. If the funds have not yet been withdrawn, we
            will refund the donation in full.
          </p>
        </section>

        <section className="card p-7">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-midnight-700">
            <RefreshCcw className="h-5 w-5 text-emerald-500" /> Failed or suspended campaigns
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-400">
            If a campaign is rejected, suspended for a policy breach, or cancelled by
            the organiser before funds are withdrawn, completed donations to that
            campaign are refunded to donors. Refunds are returned via the original
            payment method, typically within 5–10 working days.
          </p>
        </section>

        <section className="card p-7">
          <h2 className="font-serif text-lg font-semibold text-midnight-700">Chargebacks and disputes</h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-400">
            Before raising a chargeback with your bank, contact us — we can resolve
            most cases faster and without fees. Unwarranted chargebacks against
            completed, legitimate campaigns may be contested with our records.
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm font-medium text-charcoal-500">
            <Mail className="h-4 w-4 text-emerald-500" /> support@donorsarena.com
          </p>
        </section>

        <p className="text-center text-sm text-charcoal-400">
          Read also our <Link to="/terms" className="text-emerald-600">Terms &amp; Conditions</Link>.
        </p>
      </main>
    </SiteLayout>
  );
}
