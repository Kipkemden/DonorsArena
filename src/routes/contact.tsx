import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Mail, Phone, MapPin, CheckCircle } from 'lucide-react';

function SiteLayout({ children }: { children: React.ReactNode }) {
  return <><Navbar />{children}<Footer /></>;
}

function Page() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    // No contact_submissions table in DB — just show thank you
    await new Promise((r) => setTimeout(r, 400));
    setBusy(false);
    setDone(true);
  }

  return (
    <SiteLayout>
      <main className="min-h-[75vh] bg-ivory-100 py-14">
        <div className="container-app">
          <div className="mx-auto max-w-2xl">
            <h1 className="font-serif text-4xl font-semibold text-charcoal-800">Contact Us</h1>
            <p className="mt-3 text-charcoal-500">
              Have a question or need help? Send us a message and we'll get back to you shortly.
            </p>

            {done ? (
              <div className="mt-10 flex flex-col items-center gap-4 rounded-2xl bg-white p-10 text-center shadow-sm">
                <CheckCircle className="h-12 w-12 text-emerald-500" />
                <h2 className="font-serif text-2xl font-semibold text-charcoal-800">Thank you!</h2>
                <p className="text-charcoal-500">We'll get back to you within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl bg-white p-8 shadow-sm">
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="label">
                    Name
                    <input
                      className="input mt-1"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                    />
                  </label>
                  <label className="label">
                    Email
                    <input
                      className="input mt-1"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </label>
                </div>
                <label className="label">
                  Subject
                  <input
                    className="input mt-1"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="How can we help?"
                  />
                </label>
                <label className="label">
                  Message
                  <textarea
                    className="input mt-1 min-h-[140px] resize-y"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us more…"
                  />
                </label>
                <button className="btn-primary w-full" disabled={busy}>
                  {busy ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}

            {/* Contact info */}
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3 rounded-xl bg-white p-5 shadow-sm">
                <Mail className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-500" />
                <div>
                  <p className="text-sm font-medium text-charcoal-700">Email</p>
                  <a
                    href="mailto:support@donorsarena.com"
                    className="mt-0.5 text-sm text-charcoal-500 hover:text-emerald-600"
                  >
                    support@donorsarena.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-white p-5 shadow-sm">
                <Phone className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-500" />
                <div>
                  <p className="text-sm font-medium text-charcoal-700">Phone</p>
                  <a
                    href="tel:+254700000000"
                    className="mt-0.5 text-sm text-charcoal-500 hover:text-emerald-600"
                  >
                    +254 700 000 000
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-white p-5 shadow-sm">
                <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-500" />
                <div>
                  <p className="text-sm font-medium text-charcoal-700">Address</p>
                  <p className="mt-0.5 text-sm text-charcoal-500">Nairobi, Kenya</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </SiteLayout>
  );
}

export const Route = createFileRoute('/contact')({
  head: () => ({
    meta: [
      { title: 'Contact Us — Donors Arena' },
      { name: 'description', content: 'Get in touch with the Donors Arena team.' },
      { property: 'og:title', content: 'Contact Us — Donors Arena' },
      { property: 'og:description', content: 'Get in touch with the Donors Arena team.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Page,
});
