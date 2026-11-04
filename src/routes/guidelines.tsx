import { createFileRoute, Link } from '@tanstack/react-router';
import { SiteLayout } from '@/components/SiteLayout';
import { CheckCircle2, XCircle, FileText, Clock } from 'lucide-react';

export const Route = createFileRoute('/guidelines')({
  head: () => ({
    meta: [
      { title: 'Fundraising Guidelines — Donors Arena' },
      { name: 'description', content: "Do's and don'ts for running a successful, honest fundraiser on Donors Arena." },
      { property: 'og:title', content: 'Fundraising Guidelines — Donors Arena' },
      { property: 'og:description', content: "Do's and don'ts for running a successful, honest fundraiser on Donors Arena." },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: GuidelinesPage,
});

function GuidelinesPage() {
  return (
    <SiteLayout>
      <header className="bg-midnight-700 py-14 text-white">
        <div className="container-app">
          <p className="eyebrow text-gold-300">For organisers</p>
          <h1 className="section-title mt-3 text-white">Fundraising guidelines</h1>
          <p className="mt-3 max-w-2xl text-ivory-100/75">
            Campaigns that follow these guidelines are approved faster and raise more.
          </p>
        </div>
      </header>

      <main className="container-app space-y-12 py-12">
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="card p-7">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-emerald-600">
              <CheckCircle2 className="h-5 w-5" /> Do
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-charcoal-400">
              <li>• Tell the truth about the beneficiary, the need and the amounts involved.</li>
              <li>• Use photos and videos you own or have permission to share.</li>
              <li>• Explain exactly how every shilling will be used in the fund breakdown.</li>
              <li>• Keep one clear beneficiary per campaign.</li>
              <li>• Post progress updates with photos once donations start arriving.</li>
              <li>• Respond to comments and messages from supporters.</li>
              <li>• Withdraw only what the campaign has raised, for the stated purpose.</li>
            </ul>
          </div>
          <div className="card p-7">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-red-600">
              <XCircle className="h-5 w-5" /> Don't
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-charcoal-400">
              <li>• Exaggerate or invent medical conditions, debts or emergencies.</li>
              <li>• Use stock photos of other people's hardship as your own.</li>
              <li>• Raise funds for political campaigns, gambling, or prohibited goods.</li>
              <li>• Promise donor rewards or returns on donations.</li>
              <li>• Reuse the same story across duplicate campaigns.</li>
              <li>• Redirect funds to bank accounts not named in your verification.</li>
            </ul>
          </div>
        </section>

        <section className="card p-7">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-midnight-700">
            <FileText className="h-5 w-5 text-emerald-500" /> Document checklist
          </h2>
          <p className="mt-3 text-sm text-charcoal-400">
            Have these ready before you submit for verification — it speeds up approval:
          </p>
          <ul className="mt-4 grid gap-2 text-sm text-charcoal-400 sm:grid-cols-2">
            <li>• National ID — front and back photos</li>
            <li>• A clear selfie holding your ID</li>
            <li>• Proof of residence (utility bill or letter)</li>
            <li>• Hospital bills or quotations (medical campaigns)</li>
            <li>• School fee structure or admission letter (education)</li>
            <li>• Registration certificate (organisations)</li>
          </ul>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-2xl bg-ivory-200/70 p-10 text-center">
          <Clock className="h-8 w-8 text-emerald-500" />
          <h2 className="font-serif text-xl font-semibold text-midnight-700">Review timeline</h2>
          <p className="max-w-xl text-sm text-charcoal-400">
            Campaigns are reviewed within 48 hours of submission. You'll be notified
            by dashboard notification the moment your campaign is approved, or if we
            need more information.
          </p>
          <Link to="/register" className="btn-primary">
            Create your campaign
          </Link>
        </section>
      </main>
    </SiteLayout>
  );
}
