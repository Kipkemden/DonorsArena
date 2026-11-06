import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/Toast';
import { useNavigate } from '@tanstack/react-router';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { supabase } from '@/integrations/supabase/client';

function SiteLayout({ children }: { children: React.ReactNode }) {
  return <><Navbar />{children}<Footer /></>;
}

function Page() {
  const { signIn } = useAuth();
  const { show } = useToast();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = await signIn(email, password);
    if (result.error) {
      show(result.error, 'error');
      setBusy(false);
      return;
    }
    // Query the user's role directly from DB to decide redirect target
    try {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (uid) {
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', uid)
          .maybeSingle();
        const userRole = roleData?.role ?? 'donor';
        if (userRole === 'admin') {
          nav({ to: '/admin' });
        } else {
          nav({ to: '/dashboard' });
        }
      }
    } catch {
      // Fallback — if role lookup fails, send to dashboard
      nav({ to: '/dashboard' });
    }
    setBusy(false);
  }

  return (
    <SiteLayout>
      <main className="min-h-[75vh] bg-ivory-100 py-14">
        <div className="card mx-auto max-w-md p-8">
          <div className="mb-7 text-center">
            <Logo className="justify-center" />
            <h1 className="mt-6 font-serif text-3xl">Welcome back</h1>
          </div>
          <div className="my-5 flex items-center gap-3 text-sm text-charcoal-400">
            <hr className="flex-1" />Sign in with email<hr className="flex-1" />
          </div>
          <form onSubmit={submit} className="space-y-4">
            <label className="label">
              Email
              <input className="input mt-1" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
            </label>
            <label className="label">
              Password
              <input className="input mt-1" type="password" required value={password} onChange={e => setPassword(e.target.value)} />
            </label>
            <p className="text-right text-xs">
              <Link to="/forgot-password" className="text-emerald-600">Forgot password?</Link>
            </p>
            <button className="btn-primary w-full" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm">
            New to Donors Arena? <Link to="/register" className="text-emerald-600">Start fundraising</Link>
          </p>
          <p className="mt-3 text-center"><Link to="/">Back home</Link></p>
        </div>
      </main>
    </SiteLayout>
  );
}

export const Route = createFileRoute('/signin')({
  head: () => ({ meta: [{ title: 'Sign in — Donors Arena' }, { name: 'description', content: 'Sign in to manage your Donors Arena account.' }, { property: 'og:title', content: 'Sign in — Donors Arena' }, { property: 'og:description', content: 'Sign in to manage your Donors Arena account.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Page,
});
