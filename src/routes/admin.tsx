import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/app-shell";
import { adminNavigation } from "@/config/navigation";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AppShell nav={adminNavigation} area="admin">
      <Outlet />
    </AppShell>
  );
}
