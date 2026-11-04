import { Outlet, createFileRoute } from '@tanstack/react-router';

// Layout route for the organiser dashboard. The overview lives at /_authenticated/dashboard/index.tsx;
// child pages under /dashboard/* render through the outlet below.
export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardLayout,
});

function DashboardLayout() {
  return <Outlet />;
}
