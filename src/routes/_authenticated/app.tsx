import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/app-shell";
import { appNavigation } from "@/config/navigation";
import { getOrganization } from "@/lib/organization.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => pageHead("Área da oficina", "Acesse a gestão da sua oficina.", { noindex: true }),
  loader: () => getOrganization(),
  component: AppLayout,
});

function AppLayout() {
  const { organization } = Route.useLoaderData();
  return (
    <AppShell nav={appNavigation} area="app">
      <p className="mb-4 text-sm font-semibold text-muted-foreground">{organization.name}</p>
      <Outlet />
    </AppShell>
  );
}
