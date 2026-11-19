import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";

import { AuthLayout } from "@/components/layout/auth-layout";
import { FormField } from "@/components/system/form-field";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { forgotSchema, type ForgotValues } from "@/lib/schemas/auth";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/recuperar-senha")({
  head: () => pageHead("Recuperar senha", "Receba por e-mail um link para criar uma nova senha."),
  component: RecuperarSenha,
});

function RecuperarSenha() {
  const { register, handleSubmit, formState } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) });

  return (
    <AuthLayout
      title="Recuperar senha"
      description="Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha."
      footer={<Link to="/entrar" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"><ArrowLeft className="size-4" />Voltar para o login</Link>}
    >
      <form noValidate onSubmit={handleSubmit(() => notifyNotAvailableYet("A recuperação de senha"))} className="space-y-5">
        <FormField label="E-mail" error={formState.errors.email?.message} required>
          <Input type="email" autoComplete="email" placeholder="voce@suaoficina.com.br" {...register("email")} />
        </FormField>
        <Button type="submit" size="lg" className="w-full">Enviar link de recuperação</Button>
      </form>
    </AuthLayout>
  );
}
