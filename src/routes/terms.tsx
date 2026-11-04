import { createFileRoute, Link } from '@tanstack/react-router';
import { SiteLayout } from '@/components/SiteLayout';

export const Route = createFileRoute('/terms')({
  head: () => ({
    meta: [
      { title: 'Terms & Conditions — Donors Arena' },
      { name: 'description', content: 'The terms and conditions governing use of the Donors Arena crowdfunding platform.' },
      { property: 'og:title', content: 'Terms & Conditions — Donors Arena' },
      { property: 'og:description', content: 'The terms and conditions governing use of the Donors Arena crowdfunding platform.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: TermsPage,
});

const SECTIONS: { h: string; ps: string[] }[] = [
  {
    h: '1. Definitions',
    ps: [
      '"Donors Arena", "we", "us" and "our" means the Donors Arena crowdfunding platform operated from Nairobi, Kenya.',
      '"Organiser" means a registered user who creates a campaign. "Donor" means any person who contributes funds to a campaign. "Campaign" means a fundraising appeal published on the platform.',
    ],
  },
  {
    h: '2. Eligibility and accounts',
    ps: [
      'You must be at least 18 years old to create an account or withdraw funds. Minors may only participate with the involvement of a parent or guardian.',
      'You are responsible for the accuracy of the information in your account and profile, for keeping your credentials secure, and for all activity carried out under your account.',
    ],
  },
  {
    h: '3. Campaign rules',
    ps: [
      'Organisers must describe the beneficiary, the need and the intended use of funds truthfully. All photos and documents must be owned or used with permission.',
      'Campaigns are reviewed before publication and may be rejected, suspended or removed if they breach these terms, our Fundraising Guidelines, or applicable Kenyan law.',
      'Prohibited uses include political campaign financing, gambling, lending or investment schemes, and any trade in prohibited goods or services.',
    ],
  },
  {
    h: '4. Donations',
    ps: [
      'Donations are voluntary gifts and are not investments, loans or purchases. Donors do not acquire any ownership or entitlement in the campaign or its outcome.',
      'Donations are recorded with a payment reference and receipt. Donors may choose to give anonymously; in that case the donor name is withheld from public pages.',
    ],
  },
  {
    h: '5. Fees',
    ps: [
      'A one-time organiser activation fee (currently KES 500) applies before withdrawals are enabled on an account.',
      'A platform fee (currently 10%) is deducted from each approved withdrawal. Donors are not charged a platform fee on donations. Fee amounts may change; the current values are shown on the How It Works page.',
    ],
  },
  {
    h: '6. Withdrawals',
    ps: [
      'Withdrawals require review and approval by Donors Arena before payout. Payouts are sent to the verified M-Pesa or bank destination recorded by the organiser.',
      'Funds must be used for the purpose stated in the campaign. Misuse may result in suspension, clawback attempts and referral to authorities.',
    ],
  },
  {
    h: '7. Prohibited conduct',
    ps: [
      'You may not misrepresent identity or need, use another person\'s documents or photos without consent, run duplicate or fraudulent campaigns, interfere with platform security, or scrape or resell platform data.',
    ],
  },
  {
    h: '8. Liability',
    ps: [
      'Donors Arena provides the platform and payment facilitation and relies on information supplied by organisers. We are not liable for the truthfulness of organiser statements beyond the verification steps described on the Trust & Safety page, nor for outcomes of medical, educational or other events.',
      'To the maximum extent permitted by law, our aggregate liability to any user is limited to the fees that user paid to us in the six months preceding the claim.',
    ],
  },
  {
    h: '9. Governing law',
    ps: [
      'These terms are governed by the laws of the Republic of Kenya. Disputes shall be resolved in the courts of Kenya.',
    ],
  },
  {
    h: '10. Contact',
    ps: [
      'Questions about these terms: support@donorsarena.com.',
    ],
  },
];

function TermsPage() {
  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">Legal</p>
          <h1 className="section-title mt-3 text-white">Terms &amp; Conditions</h1>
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
          See also our <Link to="/privacy" className="text-emerald-600">Privacy Policy</Link> and{' '}
          <Link to="/refund-policy" className="text-emerald-600">Refund Policy</Link>.
        </p>
      </main>
    </SiteLayout>
  );
}
