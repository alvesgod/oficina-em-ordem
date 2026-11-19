import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/auth")({ head: () => pageHead("Acesso à oficina", "Entre com sua conta para acessar sua oficina."), beforeLoad: () => { throw redirect({ to: "/entrar" }); } });