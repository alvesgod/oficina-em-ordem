import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordForm } from "@/components/system/reset-password-form";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/reset-password")({ head: () => pageHead("Redefinir senha", "Use seu link de recuperação para escolher uma nova senha.", { noindex: true }), component: ResetPasswordForm });