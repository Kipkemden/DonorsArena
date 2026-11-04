import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';

/**
 * Pathless layout gating every authenticated route. Client-only (ssr: false)
 * because the session lives in browser storage and cannot be read on the server.
 */
export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      throw redirect({ to: '/signin' });
    }
  },
  component: () => <Outlet />,
});
