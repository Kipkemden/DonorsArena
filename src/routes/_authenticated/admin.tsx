import { Outlet, createFileRoute } from '@tanstack/react-router';

// Layout route for the admin console. The overview lives at /_authenticated/admin/index.tsx;
// child pages under /admin/* render through the outlet below.
export const Route = createFileRoute('/_authenticated/admin')({
  component: AdminLayout,
});

function AdminLayout() {
  return <Outlet />;
}
