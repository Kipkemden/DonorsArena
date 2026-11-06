import { useEffect, useState } from 'react';
import { Menu, X, Search, User, LayoutDashboard, ChevronDown } from 'lucide-react';
import { Link, useRouter } from '@/lib/router';
import { useAuth } from '@/lib/auth';
import { Logo } from '@/components/Logo';
import { CATEGORIES } from '@/lib/categories';
import { classnames } from '@/lib/utils';

export function Navbar() {
  const { path, navigate } = useRouter();
  const { user, profile, role, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Explore Campaigns', to: '/campaigns' },
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'Success Stories', to: '/success-stories' },
  ];

  const isActive = (to: string) => path === to || (to !== '/' && path.startsWith(to));

  // Close the mobile drawer whenever the route changes, and lock body scroll while open.
  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-ivory-300 bg-ivory-100/95 backdrop-blur-md">
      <nav className="container-app flex h-16 items-center justify-between">
        <Link to="/" className="min-w-0 shrink-0">
          <Logo />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(link.to) ? 'text-emerald-500' : 'text-charcoal-400 hover:text-midnight-700'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="relative" onMouseEnter={() => setCategoriesOpen(true)} onMouseLeave={() => setCategoriesOpen(false)}>
            <button className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-charcoal-400 hover:text-midnight-700">
              Categories
              <ChevronDown className="h-4 w-4" />
            </button>
            {categoriesOpen && (
              <div className="absolute left-0 top-full w-[480px] rounded-lg border border-ivory-300 bg-white p-2 shadow-lg">
                <div className="grid grid-cols-2 gap-1">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/campaigns?category=${cat.slug}`}
                      className="flex items-center gap-3 rounded-md p-2.5 hover:bg-ivory-100"
                      onClick={() => setCategoriesOpen(false)}
                    >
                      <cat.icon className="h-4 w-4 text-emerald-500" />
                      <span className="text-sm text-charcoal-500">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            onClick={() => navigate('/campaigns')}
            className="rounded-lg p-2 text-charcoal-400 hover:bg-ivory-200 hover:text-midnight-700"
            aria-label="Search campaigns"
          >
            <Search className="h-5 w-5" />
          </button>

          {user ? (
            <div className="relative" onMouseEnter={() => setUserMenuOpen(true)} onMouseLeave={() => setUserMenuOpen(false)}>
              <button className="flex items-center gap-2 rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm font-medium text-charcoal-500 hover:bg-ivory-100">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                  {profile?.full_name?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <ChevronDown className="h-4 w-4 text-charcoal-300" />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full w-56 rounded-lg border border-ivory-300 bg-white p-2 shadow-lg">
                  <Link to={role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-charcoal-500 hover:bg-ivory-100">
                    <LayoutDashboard className="h-4 w-4 text-charcoal-300" /> {role === 'admin' ? 'Admin Console' : 'Dashboard'}
                  </Link>
                  {role !== 'admin' && (
                    <Link to="/dashboard/campaigns" className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-charcoal-500 hover:bg-ivory-100">
                      <User className="h-4 w-4 text-charcoal-300" /> My Campaigns
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      signOut();
                      navigate('/');
                    }}
                    className="w-full text-left"
                  >
                    <span className="block rounded-md px-3 py-2.5 text-sm text-charcoal-500 hover:bg-ivory-100">Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/signin" className="btn-ghost">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary">
                Start Fundraising
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-xl p-2.5 text-charcoal-400 transition-colors hover:bg-ivory-200 active:bg-ivory-300 lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>
    </header>

      {/* Mobile drawer — rendered OUTSIDE the header so backdrop-blur doesn't trap it */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-label="Menu">
          <div className="absolute inset-0 bg-midnight-700/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 top-16 flex flex-col bg-ivory-100 shadow-2xl">
            <nav className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-2">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={classnames(
                    'flex min-h-12 items-center rounded-xl px-4 text-base font-medium transition-colors',
                    isActive(link.to) ? 'bg-emerald-50 text-emerald-600' : 'text-charcoal-500 active:bg-ivory-200'
                  )}
                >
                  {link.label}
                </Link>
              ))}

              <p className="px-4 pb-1 pt-5 text-xs font-semibold uppercase tracking-widest text-charcoal-300">
                Browse by cause
              </p>
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/campaigns?category=${cat.slug}`}
                  className={classnames(
                    'flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm transition-colors',
                    isActive('/campaigns') && path.includes(cat.slug)
                      ? 'bg-emerald-50 font-medium text-emerald-600'
                      : 'text-charcoal-500 active:bg-ivory-200'
                  )}
                >
                  <cat.icon className="h-4 w-4 shrink-0 text-emerald-500" />
                  {cat.name}
                </Link>
              ))}

              {user && (
                <>
                  <p className="px-4 pb-1 pt-5 text-xs font-semibold uppercase tracking-widest text-charcoal-300">
                    Account
                  </p>
                  <Link
                    to={role === 'admin' ? '/admin' : '/dashboard'}
                    className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-base font-medium text-charcoal-500 active:bg-ivory-200"
                  >
                    <LayoutDashboard className="h-5 w-5 shrink-0 text-emerald-500" /> {role === 'admin' ? 'Admin Console' : 'Organiser dashboard'}
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      navigate('/');
                    }}
                    className="flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-base font-medium text-charcoal-500 active:bg-ivory-200"
                  >
                    <User className="h-5 w-5 shrink-0 text-charcoal-300" /> Sign out
                  </button>
                </>
              )}
            </nav>

            {!user && (
              <div className="safe-bottom grid grid-cols-2 gap-3 border-t border-ivory-300 bg-white p-4">
                <Link to="/signin" className="btn-secondary w-full">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary w-full">
                  Start Fundraising
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
