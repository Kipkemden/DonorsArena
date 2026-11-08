import { Outlet, createFileRoute } from '@tanstack/react-router';

// Layout route — the campaigns list lives at campaigns/index.tsx,
// the create form at campaigns/new.tsx. Both render through this Outlet.
export const Route = createFileRoute('/_authenticated/dashboard/campaigns')({
  component: () => <Outlet />,
});
