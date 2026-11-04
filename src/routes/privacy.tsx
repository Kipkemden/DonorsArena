import { createFileRoute, Link } from '@tanstack/react-router';
import { SiteLayout } from '@/components/SiteLayout';

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: [
      { title: 'Privacy Policy — Donors Arena' },
      { name: 'description', content: 'How Donors Arena collects, uses and protects your personal data.' },
      { property: 'og:title', content: 'Privacy Policy — Donors Arena' },
      { property: 'og:description', content: 'How Donors Arena collects, uses and protects your personal data.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS: { h: string; ps: string[] }[] = [
  {
    h: 'Data we collect',
    ps: [
      'Account data: your name, email address, phone number, county and town, and account type (individual, organisation or community).',
      'Verification data: for organisers — ID number, ID document images, a selfie and proof of residence, plus organisation name and registration number where applicable. These are used only for identity verification and withdrawal review.',
      'Donation data: donation amounts, payment method and references, and any name, email or phone you choose to share. Anonymous donations do not display your name.',
      'Technical data: session information stored in your own browser to keep you signed in.',
    ],
  },
  {
    h: 'How we use your data',
    ps: [
      'To operate campaigns and donations, verify organisers, review withdrawals, issue receipts, prevent fraud, and provide support.',
      'We do not sell your personal data, and we do not use it for third-party advertising.',
    ],
  },
  {
    h: 'Who can see what',
    ps: [
      'Your name, county and verification badge are visible on campaigns you organise. Your email and phone are never shown publicly.',
      'Organisers see the donor name on donations to their campaigns unless the donation is anonymous.',
      'Verified administrators can view verification documents strictly for review purposes, and every admin action is recorded in an audit log.',
    ],
  },
  {
    h: 'Storage and security',
    ps: [
      'Data is stored in an encrypted, access-controlled database. Row-level security restricts each user to their own records; public pages only expose campaign and donation information intended to be public.',
    ],
  },
  {
    h: 'Your rights',
    ps: [
      'You may request access to, correction of, or deletion of your personal data at any time by emailing support@donorsarena.com. We respond within 30 days.',
      'This policy is designed to comply with the Kenya Data Protection Act, 2019.',
    ],
  },
  {
    h: 'Contact',
    ps: ['Privacy questions: support@donorsarena.com.'],
  },
];

function PrivacyPage() {
  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">Legal</p>
          <h1 className="section-title mt-3 text-white">Privacy Policy</h1>
          <p className="mt-2 text-sm text-ivory-100/60">Last updated: 3 November 2026</p>
        </div>
      </header>
      <main className="container-app max-w-3xl py-12">
        {SECTIONS.map((s) => (
          <section key={s.h} className="mb-8">
            <h2 className="font-serif text-lg font-semibold text-midnight-700">{s.h}</h2>
            {s.ps.map((p, i) => (
              <p key={i} className="mt-2 text-sm leading-relaxed text-charcoal-400">{p}</p>
            ))}
          </section>
        ))}
        <p className="text-sm text-charcoal-400">
          See also our <Link to="/terms" className="text-emerald-600">Terms &amp; Conditions</Link>.
        </p>
      </main>
    </SiteLayout>
  );
}
