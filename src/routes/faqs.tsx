import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { SiteLayout } from '@/components/SiteLayout';
import { ChevronDown } from 'lucide-react';

export const Route = createFileRoute('/faqs')({
  head: () => ({
    meta: [
      { title: 'FAQs — Donors Arena' },
      { name: 'description', content: 'Frequently asked questions about donating, fundraising, verification, fees and withdrawals on Donors Arena.' },
      { property: 'og:title', content: 'FAQs — Donors Arena' },
      { property: 'og:description', content: 'Frequently asked questions about donating, fundraising, verification, fees and withdrawals on Donors Arena.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: FaqsPage,
});

const FAQS: { section: string; items: { q: string; a: string }[] }[] = [
  {
    section: 'Donating',
    items: [
      {
        q: 'How do I donate?',
        a: 'Open any live campaign, choose or enter an amount, and pay via M-Pesa, card or bank transfer. You can add a name and message, or give anonymously. Every completed donation receives a receipt number.',
      },
      {
        q: 'Can I donate without creating an account?',
        a: 'Yes. Guest donations are welcome — simply leave your name (or choose to give anonymously) and an email if you would like a receipt reference.',
      },
      {
        q: 'Can I donate anonymously?',
        a: 'Absolutely. Tick "Give anonymously" before donating and only the amount and date are shown publicly — your name is hidden from the campaign page and the organiser.',
      },
      {
        q: 'Do I get a receipt?',
        a: 'Yes. Each completed donation generates a receipt number shown immediately after payment and stored against your donation.',
      },
      {
        q: 'Can I get a refund?',
        a: 'Donations are generally final. If you donated in error, contact support@donorsarena.com within 48 hours and we will review your case. See our Refund Policy for details.',
      },
    ],
  },
  {
    section: 'Fundraising',
    items: [
      {
        q: 'Who can start a campaign?',
        a: 'Any registered user can create a campaign for themselves or on behalf of a beneficiary. Choose the account type that fits you: individual, organisation or community group.',
      },
      {
        q: 'Why does my campaign need approval?',
        a: 'Every campaign is reviewed by our team before going live. This protects donors from fraud and keeps the platform trustworthy. Reviews typically complete within 48 hours.',
      },
      {
        q: 'What makes a campaign likely to succeed?',
        a: 'Honest storytelling, clear photos you own, a specific goal, a transparent breakdown of how funds will be used, and regular updates once donations start coming in.',
      },
      {
        q: 'Can I run more than one campaign?',
        a: 'Yes, you can create multiple campaigns, but each should serve a distinct beneficiary or cause.',
      },
    ],
  },
  {
    section: 'Verification & fees',
    items: [
      {
        q: 'What is organiser verification?',
        a: 'Verification confirms who you are. You submit your ID number and supporting documents; once approved, a "Verified" badge appears next to your name on every campaign you run.',
      },
      {
        q: 'What documents do I need?',
        a: 'A government ID (front and back), a selfie, and proof of residence. Organisations also provide the registration certificate. See Trust & Safety for the full checklist.',
      },
      {
        q: 'What is the KES 500 activation fee?',
        a: 'A one-time fee of KES 500 that activates your organiser account. Here\'s the important part: we don\'t keep it. It is added as a donation to the Donors Arena Community Fund, which supports other fundraisers on the platform. Think of it as your first contribution to the community you\'re joining.',
      },
      {
        q: 'What is the withdrawal fee?',
        a: 'When you withdraw funds, 10% of the withdrawn amount is deducted as the platform fee. The remaining 90% is paid out after admin review. There are no charges on donations themselves.',
      },
    ],
  },
  {
    section: 'Withdrawals & safety',
    items: [
      {
        q: 'How do withdrawals work?',
        a: 'Request a withdrawal from your dashboard, choosing the amount and your M-Pesa or bank destination. Our team reviews the request before releasing the payout.',
      },
      {
        q: 'How long do payouts take?',
        a: 'Approved payouts are typically processed within 1–3 working days, depending on the payment destination.',
      },
      {
        q: 'How do I report a suspicious campaign?',
        a: 'Email support@donorsarena.com with the campaign link and a short explanation. Our trust & safety team investigates every report.',
      },
      {
        q: 'Is my personal data safe?',
        a: 'We collect only what is needed to run campaigns and payments, and we never sell your data. See our Privacy Policy for the details.',
      },
    ],
  },
];

function FaqsPage() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">Answers</p>
          <h1 className="section-title mt-3 text-white">Frequently asked questions</h1>
        </div>
      </header>

      <main className="container-app max-w-4xl py-12">
        {FAQS.map((group) => (
          <section key={group.section} className="mb-10">
            <h2 className="font-serif text-xl font-semibold text-emerald-600">{group.section}</h2>
            <div className="mt-4 space-y-3">
              {group.items.map((f) => {
                const id = group.section + f.q;
                const isOpen = open === id;
                return (
                  <div key={id} className="card overflow-hidden">
                    <button
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                      onClick={() => setOpen(isOpen ? null : id)}
                    >
                      <span className="font-medium text-charcoal-500">{f.q}</span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-charcoal-300 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <p className="border-t border-ivory-300 px-5 py-4 text-sm leading-relaxed text-charcoal-400">
                        {f.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
        <p className="text-center text-sm text-charcoal-400">
          Didn't find your answer? Visit the <Link to="/help" className="text-emerald-600">Help Centre</Link> or
          email support@donorsarena.com.
        </p>
      </main>
    </SiteLayout>
  );
}
