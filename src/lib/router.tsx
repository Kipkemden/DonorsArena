import { Link as TanStackLink, useRouterState, useNavigate } from '@tanstack/react-router';
import type { ReactNode } from 'react';

/**
 * Compatibility shim over TanStack Router so components ported from the Bolt
 * project keep their original `Link` / `useRouter` imports from '@/lib/router'.
 */

export function Link({
  to,
  children,
  className,
  onClick,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const [pathname, query] = to.split('?');
  const searchObj = Object.fromEntries(new URLSearchParams(query ?? ''));
  const hasSearch = Object.keys(searchObj).length > 0;

  return (
    <TanStackLink
      to={pathname as never}
      {...(hasSearch ? { search: searchObj as never } : {})}
      className={className}
      onClick={() => onClick?.()}
    >
      {children}
    </TanStackLink>
  );
}

export function useRouter() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const navigate = useNavigate();

  function navigateTo(to: string) {
    const [target, query] = to.split('?');
    const searchObj = Object.fromEntries(new URLSearchParams(query ?? ''));
    const hasSearch = Object.keys(searchObj).length > 0;
    if (!hasSearch && target === pathname) return;
    navigate({
      to: target as never,
      ...(hasSearch ? { search: searchObj as never } : {}),
    });
  }

  return { path: pathname + searchStr, navigate: navigateTo };
}
