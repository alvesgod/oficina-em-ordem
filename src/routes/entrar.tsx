import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { AuthLayout } from "@/components/layout/auth-layout";
import { FormField } from "@/components/system/form-field";
import { PasswordInput } from "@/components/system/password-input";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/auth-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema, type LoginValues } from "@/lib/schemas/auth";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/entrar")({
  head: () => pageHead("Entrar", "Acesse a conta da sua oficina."),
  component: Entrar,
});

function Entrar() {
  const navigate = useNavigate();
  const user = useAccount();
  const [error, setError] = useState("");
  useEffect(() => { if (user?.email_confirmed_at) void navigate({ to: "/onboarding", replace: true }); }, [user, navigate]);
  const { register, handleSubmit, formState } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });
  const { errors } = formState;

  return (
    <AuthLayout
      title="Entrar"
      description="Acesse a conta da sua oficina."
      footer={<>Ainda não tem conta? <Link to="/cadastro" className="font-semibold text-primary hover:underline">Criar conta</Link></>}
    >
      <form noValidate onSubmit={handleSubmit(async (values) => {
        setError("");
        const result = await supabase.auth.signInWithPassword(values);
        if (result.error) { setError(result.error.code === "email_not_confirmed" ? "Confirme seu e-mail antes de entrar." : "E-mail ou senha incorretos. Tente novamente."); return; }
        await navigate({ to: "/onboarding", replace: true });
      })} className="space-y-5">
        <FormField label="E-mail" error={errors.email?.message} required>
          <Input type="email" autoComplete="email" placeholder="voce@suaoficina.com.br" {...register("email")} />
        </FormField>
        <div className="space-y-1.5">
          <FormField label="Senha" error={errors.password?.message} required>
            <PasswordInput autoComplete="current-password" {...register("password")} />
          </FormField>
          <div className="text-right">
            <Link to="/recuperar-senha" className="text-sm font-medium text-primary hover:underline">Esqueci minha senha</Link>
          </div>
        </div>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>Entrar</Button>
      </form>
    </AuthLayout>
  );
}
