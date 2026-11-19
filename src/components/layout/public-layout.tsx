import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";

import { Brand } from "@/components/system/brand";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { APP_NAME, APP_TAGLINE } from "@/config/app";
import { useAccount } from "@/lib/auth-state";

const links = [
  { to: "/", label: "Início" },
  { to: "/recursos", label: "Recursos" },
] as const;

export function PublicLayout({ children }: { children: ReactNode }) {
  const user = useAccount();
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link to="/" aria-label={`${APP_NAME} — início`}><Brand /></Link>
          <nav aria-label="Site" className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                activeOptions={{ exact: true }}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-2 md:flex">
            <Button variant="ghost" asChild><Link to={user ? "/app" : "/entrar"}>{user ? "Minha oficina" : "Entrar"}</Link></Button>
            {!user && <Button asChild><Link to="/cadastro">Criar conta</Link></Button>}
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="ml-auto md:hidden" aria-label="Abrir menu">
                <Menu className="!size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader><SheetTitle className="text-left"><Brand /></SheetTitle></SheetHeader>
              <nav aria-label="Site" className="mt-6 flex flex-col gap-1">
                {links.map((l) => (
                  <Link key={l.to} to={l.to} className="rounded-md px-3 py-3 text-base font-medium hover:bg-accent">{l.label}</Link>
                ))}
              </nav>
              <div className="mt-6 flex flex-col gap-2">
                <Button variant="outline" asChild><Link to={user ? "/app" : "/entrar"}>{user ? "Minha oficina" : "Entrar"}</Link></Button>
                {!user && <Button asChild><Link to="/cadastro">Criar conta</Link></Button>}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <Brand />
            <p className="text-sm text-muted-foreground">{APP_TAGLINE}</p>
          </div>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {APP_NAME}. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
