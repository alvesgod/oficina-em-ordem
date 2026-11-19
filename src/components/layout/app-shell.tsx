import type { ReactNode } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/auth-state";
import { ArrowLeftRight, Bell, CircleUser, CreditCard, LogOut, Menu, Settings, ShieldCheck } from "lucide-react";

import { Brand } from "@/components/system/brand";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { isNavItemActive, type NavGroup, type NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

type Area = "app" | "admin";

type AppShellProps = { nav: NavGroup[]; area: Area; children: ReactNode };

export function AppShell({ nav, area, children }: AppShellProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-svh w-full">
        <AppSidebar nav={nav} area={area} />
        <SidebarInset className="min-w-0 bg-background">
          <TopBar nav={nav} area={area} />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-10 lg:px-8">
            {children}
          </main>
          <MobileBottomNav nav={nav} />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function usePathname() {
  return useRouterState({ select: (s) => s.location.pathname });
}

function AppSidebar({ nav, area }: { nav: NavGroup[]; area: Area }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3">
        <Link to={area === "admin" ? "/admin" : "/app"} className="flex items-center gap-2 overflow-hidden" onClick={() => setOpenMobile(false)}>
          <Brand tone="light" className="group-data-[collapsible=icon]:hidden" />
          <Brand tone="light" compact className="hidden group-data-[collapsible=icon]:inline-flex" />
        </Link>
      </SidebarHeader>

      <SidebarContent className="py-2">
        {area === "admin" && (
          <div className="mx-3 mt-2 flex items-center gap-2 rounded-md bg-sidebar-accent px-3 py-2 text-sm font-semibold text-sidebar-primary group-data-[collapsible=icon]:hidden">
            <ShieldCheck className="size-4" aria-hidden />
            Área do superadmin
          </div>
        )}
        {nav.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-sidebar-muted">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isNavItemActive(pathname, item.url);
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.title}
                        className="h-10 text-[15px] text-sidebar-foreground/85 data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground data-[active=true]:shadow-[inset_3px_0_0_var(--sidebar-primary)] [&>svg]:size-[18px]"
                      >
                        <Link to={item.url} onClick={() => setOpenMobile(false)} aria-current={active ? "page" : undefined}>
                          <item.icon aria-hidden className={cn(active && "text-sidebar-primary")} />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {area === "admin" && <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={area === "admin" ? "Voltar para a oficina" : "Área do superadmin"} className="h-10 text-sidebar-muted hover:text-sidebar-accent-foreground">
              <Link to={area === "admin" ? "/app" : "/admin"} onClick={() => setOpenMobile(false)}>
                <ArrowLeftRight aria-hidden />
                <span>{area === "admin" ? "Voltar para a oficina" : "Área do superadmin"}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>}
      <SidebarRail />
    </Sidebar>
  );
}

function currentTitle(nav: NavGroup[], pathname: string): string | undefined {
  const items = nav.flatMap((g) => g.items);
  return items.find((i) => isNavItemActive(pathname, i.url))?.title;
}

function TopBar({ nav, area }: { nav: NavGroup[]; area: Area }) {
  const pathname = usePathname();
  const title = currentTitle(nav, pathname);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/80 sm:px-6">
      <SidebarTrigger className="size-10 [&_svg]:size-5" aria-label="Abrir ou fechar menu lateral" />
      <div className="h-6 w-px bg-border" aria-hidden />
      <p className="min-w-0 truncate font-display text-base font-semibold text-foreground">
        {title ?? (area === "admin" ? "Superadmin" : "Oficina")}
      </p>

      <div className="ml-auto flex items-center gap-1">
        <NotificationsButton />
        <UserMenu area={area} />
      </div>
    </header>
  );
}

function NotificationsButton() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Notificações">
          <Bell className="!size-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="border-b px-4 py-3">
          <p className="font-display text-base font-semibold">Notificações</p>
        </div>
        <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
          <Bell className="size-6 text-muted-foreground" aria-hidden />
          <p className="text-sm font-medium">Nenhuma notificação por aqui</p>
          <p className="text-sm text-muted-foreground">Avisos sobre ordens, pagamentos e lembretes aparecerão nesta lista.</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function UserMenu({ area }: { area: Area }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAccount();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-2 sm:px-3" aria-label="Menu da conta">
          <CircleUser className="!size-6 text-muted-foreground" />
          <span className="hidden text-sm font-medium sm:inline">Minha conta</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate text-sm">{user?.user_metadata['name'] ?? "Minha conta"}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="h-10 cursor-pointer">
          <Link to="/app/configuracoes"><Settings />Configurações</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="h-10 cursor-pointer">
          <Link to="/app/assinatura"><CreditCard />Assinatura</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => { void (async () => { await queryClient.cancelQueries(); queryClient.clear(); const result = await supabase.auth.signOut(); if (!result.error) await navigate({ to: "/auth", replace: true }); })(); }} className="h-10 cursor-pointer text-destructive focus:text-destructive">
          <LogOut />Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileBottomNav({ nav }: { nav: NavGroup[] }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const items: NavItem[] = nav.flatMap((g) => g.items).filter((i) => i.mobile).slice(0, 4);

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const active = isNavItemActive(pathname, item.url);
          return (
            <li key={item.url}>
              <Link
                to={item.url}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium leading-tight",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <item.icon className="size-5" aria-hidden />
                <span className="max-w-full truncate px-1">{shortLabel(item.title)}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={() => setOpenMobile(true)}
            className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground"
          >
            <Menu className="size-5" aria-hidden />
            Mais
          </button>
        </li>
      </ul>
    </nav>
  );
}

function shortLabel(title: string) {
  return title === "Ordens de serviço" ? "Ordens" : title;
}
