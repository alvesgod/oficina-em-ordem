import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import { AuthLayout } from "@/components/layout/auth-layout";
import { FormField } from "@/components/system/form-field";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { forgotSchema, type ForgotValues } from "@/lib/schemas/auth";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/recuperar-senha")({
  head: () => pageHead("Recuperar senha", "Receba por e-mail um link para criar uma nova senha."),
  component: RecuperarSenha,
});

function RecuperarSenha() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) });

  return (
    <AuthLayout
      title="Recuperar senha"
      description="Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha."
      footer={<Link to="/entrar" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"><ArrowLeft className="size-4" />Voltar para o login</Link>}
    >
      {sent ? <p role="status">Se este e-mail estiver cadastrado, você receberá um link para criar uma nova senha.</p> : <form noValidate onSubmit={handleSubmit(async ({ email }) => {
        const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) { setError("Não foi possível enviar o link. Tente novamente em alguns minutos."); return; }
        setSent(true);
      })} className="space-y-5">
        <FormField label="E-mail" error={formState.errors.email?.message} required>
          <Input type="email" autoComplete="email" placeholder="voce@suaoficina.com.br" {...register("email")} />
        </FormField>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>Enviar link de recuperação</Button>
      </form>}
    </AuthLayout>
  );
}
