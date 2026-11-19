import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordForm } from "@/components/system/reset-password-form";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/redefinir-senha")({
  head: () => pageHead("Criar nova senha", "Defina uma nova senha para acessar sua conta.", { noindex: true }),
  component: ResetPasswordForm,
});
