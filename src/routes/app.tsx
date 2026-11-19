import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/app-shell";
import { appNavigation } from "@/config/navigation";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <AppShell nav={appNavigation} area="app">
      <Outlet />
    </AppShell>
  );
}
