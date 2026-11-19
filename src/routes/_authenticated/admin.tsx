import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/app-shell";
import { adminNavigation } from "@/config/navigation";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: () => { throw redirect({ to: "/app" }); },
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AppShell nav={adminNavigation} area="admin">
      <Outlet />
    </AppShell>
  );
}
