import type { ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth';
import {
  LayoutDashboard,
  Megaphone,
  BadgeCheck,
  Banknote,
  Users,
  Flag,
  Settings,
  Globe,
  ClipboardList,
  BarChart3,
  Zap,
} from 'lucide-react';
import { classnames } from '@/lib/utils';

const NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Campaigns', to: '/admin/campaigns', icon: Megaphone },
  { label: 'Verification', to: '/admin/verification', icon: BadgeCheck },
  { label: 'Withdrawals', to: '/admin/withdrawals', icon: Banknote },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Reports', to: '/admin/reports', icon: Flag },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: ClipboardList },
  { label: 'Financial Intel', to: '/admin/financial-intelligence', icon: BarChart3 },
  { label: 'Activation', to: '/admin/activation-payments', icon: Zap },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminShell({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="flex min-h-screen bg-ivory-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-midnight-800 text-ivory-100 lg:flex">
        <div className="border-b border-ivory-100/10 p-5">
          <span className="font-serif text-base font-semibold">Donors Arena</span>
          <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-widest text-gold-300">Admin console</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={classnames(
                  'flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active ? 'bg-gold-300 text-midnight-700' : 'text-ivory-100/70 hover:bg-white/10'
                )}
              >
                <item.icon className="h-[18px] w-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-ivory-100/10 p-4">
          <Link to="/" className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-ivory-100/70 hover:bg-white/10">
            <Globe className="h-[18px] w-[18px]" /> View site
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <div className="flex flex-wrap gap-1 border-b border-ivory-300 bg-white px-4 py-3 lg:hidden">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className="badge whitespace-nowrap bg-ivory-200 text-charcoal-500">
              {item.label}
            </Link>
          ))}
        </div>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-300 bg-ivory-100 px-6 py-5">
          <h1 className="font-serif text-xl font-semibold text-midnight-700">{title}</h1>
          {action}
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

/** Rendered when a signed-in user without the admin role opens an admin page. */
export function NotAuthorised() {
  return (
    <div className="card mx-auto mt-16 max-w-md p-10 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">✕</span>
      <h2 className="mt-4 font-serif text-xl font-semibold text-midnight-700">Not authorised</h2>
      <p className="mt-2 text-sm text-charcoal-400">
        This console is restricted to Donors Arena administrators.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Back to site
      </Link>
    </div>
  );
}
