import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { AuthLayout } from "@/components/layout/auth-layout";
import { FormField } from "@/components/system/form-field";
import { PasswordInput } from "@/components/system/password-input";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { Button } from "@/components/ui/button";
import { resetSchema, type ResetValues } from "@/lib/schemas/auth";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/redefinir-senha")({
  head: () => pageHead("Criar nova senha", "Defina uma nova senha para acessar sua conta.", { noindex: true }),
  component: RedefinirSenha,
});

function RedefinirSenha() {
  const { register, handleSubmit, formState } = useForm<ResetValues>({ resolver: zodResolver(resetSchema) });
  const { errors } = formState;

  return (
    <AuthLayout title="Criar nova senha" description="Escolha uma senha nova para a sua conta.">
      <form noValidate onSubmit={handleSubmit(() => notifyNotAvailableYet("A troca de senha"))} className="space-y-5">
        <FormField label="Nova senha" hint="Use pelo menos 8 caracteres." error={errors.password?.message} required>
          <PasswordInput autoComplete="new-password" {...register("password")} />
        </FormField>
        <FormField label="Confirmar nova senha" error={errors.confirm?.message} required>
          <PasswordInput autoComplete="new-password" {...register("confirm")} />
        </FormField>
        <Button type="submit" size="lg" className="w-full">Salvar nova senha</Button>
      </form>
    </AuthLayout>
  );
}
