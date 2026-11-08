import { useState, type ReactNode } from 'react';
import { Link, useRouterState, useNavigate } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth';
import { Logo } from '@/components/Logo';
import {
  LayoutDashboard,
  Megaphone,
  HeartHandshake,
  Banknote,
  BadgeCheck,
  Bell,
  Globe,
  LogOut,
  Plus,
  Wallet,
  FileText,
  MessageSquare,
  Settings,
  Zap,
  Menu,
  X,
} from 'lucide-react';
import { classnames } from '@/lib/utils';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: boolean;
}

/** Shared shell for the organiser dashboard pages. */
export function DashboardShell({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { profile, role, signOut } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isAdmin = role === 'admin';

  const showActivationBadge =
    !isAdmin && profile?.activation_status !== 'active' && profile?.activation_status !== 'waived';

  const NAV: NavItem[] = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'My Campaigns', to: '/dashboard/campaigns/', icon: Megaphone },
    { label: 'Donations', to: '/dashboard/donations', icon: HeartHandshake },
    { label: 'Withdrawals', to: '/dashboard/withdrawals', icon: Banknote },
    { label: 'Wallet', to: '/dashboard/wallet', icon: Wallet },
    // Admins are pre-trusted — they do not go through identity verification
    ...(!isAdmin ? [
      { label: 'Verification', to: '/dashboard/verification', icon: BadgeCheck } as NavItem,
      { label: 'Activation', to: '/dashboard/activation', icon: Zap, badge: showActivationBadge } as NavItem,
    ] : []),
    { label: 'Notifications', to: '/dashboard/notifications', icon: Bell },
    { label: 'Updates', to: '/dashboard/updates', icon: FileText },
    { label: 'Comments', to: '/dashboard/comments', icon: MessageSquare },
    { label: 'Settings', to: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-ivory-100">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-midnight-700 text-ivory-100 lg:flex">
        <div className="border-b border-ivory-100/10 p-5">
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none">
              <rect width="40" height="40" rx="8" fill="#F8F6F0" fillOpacity="0.1" />
              <path d="M20 8 L28 16 L20 32 L12 16 Z" fill="#087F5B" />
              <circle cx="20" cy="14" r="3" fill="#D6A84B" />
            </svg>
            <div className="flex flex-col leading-none">
              <span className="font-serif text-base font-semibold text-ivory-100">Donors Arena</span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-emerald-300">Organiser</span>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={classnames(
                  'flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active ? 'bg-emerald-500 text-white' : 'text-ivory-100/70 hover:bg-white/10 hover:text-ivory-100'
                )}
              >
                <item.icon className="h-4.5 w-4.5 h-[18px] w-[18px] shrink-0" />
                {item.label}
                {item.badge && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-amber-400" />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-ivory-100/10 p-4">
          <Link to="/" className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-ivory-100/70 hover:bg-white/10">
            <Globe className="h-[18px] w-[18px]" /> Back to site
          </Link>
          <button
            onClick={() => {
              signOut();
              navigate({ to: '/' });
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-ivory-100/70 hover:bg-white/10"
          >
            <LogOut className="h-[18px] w-[18px]" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Mobile nav — hamburger + slide-out drawer */}
        <div className="flex items-center justify-between border-b border-ivory-300 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-ivory-300 text-charcoal-500 hover:bg-ivory-100"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Logo showText={false} />
          </div>
          <p className="text-xs text-charcoal-300">{profile?.full_name ?? 'organiser'}</p>
        </div>

        {/* Mobile drawer overlay */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-midnight-700/50"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-midnight-700 text-ivory-100 shadow-2xl">
              <div className="flex items-center justify-between border-b border-ivory-100/10 p-5">
                <div className="flex items-center gap-2.5">
                  <svg viewBox="0 0 40 40" className="h-8 w-8" fill="none">
                    <rect width="40" height="40" rx="8" fill="#F8F6F0" fillOpacity="0.1" />
                    <path d="M20 8 L28 16 L20 32 L12 16 Z" fill="#087F5B" />
                    <circle cx="20" cy="14" r="3" fill="#D6A84B" />
                  </svg>
                  <div className="flex flex-col leading-none">
                    <span className="font-serif text-sm font-semibold">Donors Arena</span>
                    <span className="text-[10px] uppercase tracking-widest text-emerald-300">Organiser</span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ivory-100/60 hover:bg-white/10"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto p-4">
                {NAV.map((item) => {
                  const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileNavOpen(false)}
                      className={classnames(
                        'flex items-center gap-3 rounded-lg px-3.5 py-3 text-sm font-medium transition-colors',
                        active ? 'bg-emerald-500 text-white' : 'text-ivory-100/70 hover:bg-white/10 hover:text-ivory-100'
                      )}
                    >
                      <item.icon className="h-[18px] w-[18px] shrink-0" />
                      {item.label}
                      {item.badge && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-amber-400" />
                      )}
                    </Link>
                  );
                })}
              </nav>
              <div className="space-y-1 border-t border-ivory-100/10 p-4">
                <Link
                  to="/"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3.5 py-3 text-sm font-medium text-ivory-100/70 hover:bg-white/10"
                >
                  <Globe className="h-[18px] w-[18px]" /> Back to site
                </Link>
                <button
                  onClick={() => {
                    signOut();
                    navigate({ to: '/' });
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-left text-sm font-medium text-ivory-100/70 hover:bg-white/10"
                >
                  <LogOut className="h-[18px] w-[18px]" /> Sign out
                </button>
              </div>
            </aside>
          </div>
        )}

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-300 bg-ivory-100 px-6 py-5">
          <div>
            <h1 className="font-serif text-xl font-semibold text-midnight-700">{title}</h1>
            <p className="text-xs text-charcoal-300">Signed in as {profile?.full_name ?? 'organiser'}</p>
          </div>
          {action ?? (
            <Link to="/dashboard/campaigns/new" className="btn-primary !px-4 !py-2 text-sm">
              <Plus className="h-4 w-4" /> New Campaign
            </Link>
          )}
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
