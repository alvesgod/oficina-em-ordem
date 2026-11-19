import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/auth-layout";
import { FormField } from "@/components/system/form-field";
import { PasswordInput } from "@/components/system/password-input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { resetSchema, type ResetValues } from "@/lib/schemas/auth";
import { useRecovery } from "@/lib/auth-state";

export function ResetPasswordForm() {
  const recoverySession = useRecovery();
  const [valid, setValid] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const form = useForm<ResetValues>({ resolver: zodResolver(resetSchema) });
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    if (!recovery && !recoverySession) return;
    void supabase.auth.getUser().then(({ data }) => setValid(Boolean(data.user)));
  }, [recoverySession]);
  return <AuthLayout title="Criar nova senha" description="Escolha uma senha nova para sua conta.">
    {!valid ? <p role="status" className="text-sm text-muted-foreground">Abra o link recebido por e-mail. <Link className="text-primary" to="/recuperar-senha">Solicitar outro link</Link></p> :
      <form className="space-y-5" onSubmit={form.handleSubmit(async ({ password }) => {
        const result = await supabase.auth.updateUser({ password });
        if (result.error) { setError("Não foi possível atualizar a senha. Solicite outro link."); return; }
        await supabase.auth.signOut();
        await navigate({ to: "/entrar", replace: true });
      })}>
        <FormField label="Nova senha" error={form.formState.errors.password?.message}><PasswordInput autoComplete="new-password" {...form.register("password")} /></FormField>
        <FormField label="Confirmar nova senha" error={form.formState.errors.confirm?.message}><PasswordInput autoComplete="new-password" {...form.register("confirm")} /></FormField>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>Salvar nova senha</Button>
      </form>}
  </AuthLayout>;
}