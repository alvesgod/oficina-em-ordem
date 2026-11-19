import { createFileRoute, Link } from "@tanstack/react-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { AuthLayout } from "@/components/layout/auth-layout";
import { FormField } from "@/components/system/form-field";
import { PasswordInput } from "@/components/system/password-input";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { formatPhone } from "@/lib/format";
import { signupSchema, type SignupValues } from "@/lib/schemas/auth";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cadastro")({
  head: () => pageHead("Criar conta", "Cadastre sua oficina e comece a organizar ordens de serviço, clientes e financeiro."),
  component: Cadastro,
});

function Cadastro() {
  const { register, handleSubmit, control, formState } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { phone: "" },
  });
  const { errors } = formState;

  return (
    <AuthLayout
      title="Criar conta"
      description="Cadastre-se e configure sua oficina em poucos minutos."
      footer={<>Já tem conta? <Link to="/entrar" className="font-semibold text-primary hover:underline">Entrar</Link></>}
    >
      <form noValidate onSubmit={handleSubmit(() => notifyNotAvailableYet("O cadastro"))} className="space-y-5">
        <FormField label="Seu nome" error={errors.name?.message} required>
          <Input autoComplete="name" placeholder="Nome e sobrenome" {...register("name")} />
        </FormField>
        <FormField label="Nome da oficina" error={errors.shopName?.message} required>
          <Input autoComplete="organization" placeholder="Como sua oficina é conhecida" {...register("shopName")} />
        </FormField>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="E-mail" error={errors.email?.message} required>
            <Input type="email" autoComplete="email" placeholder="voce@suaoficina.com.br" {...register("email")} />
          </FormField>
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <FormField label="Telefone / WhatsApp" error={errors.phone?.message} required>
                <Input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="(00) 00000-0000"
                  {...field}
                  onChange={(e) => field.onChange(formatPhone(e.target.value))}
                />
              </FormField>
            )}
          />
        </div>
        <FormField label="Senha" hint="Use pelo menos 8 caracteres." error={errors.password?.message} required>
          <PasswordInput autoComplete="new-password" {...register("password")} />
        </FormField>
        <FormField label="Confirmar senha" error={errors.confirm?.message} required>
          <PasswordInput autoComplete="new-password" {...register("confirm")} />
        </FormField>
        <Controller
          control={control}
          name="terms"
          render={({ field }) => (
            <div className="space-y-1.5">
              <label className="flex items-start gap-3 text-sm text-foreground">
                <Checkbox
                  checked={field.value === true}
                  onCheckedChange={(v) => field.onChange(v === true ? true : undefined)}
                  aria-invalid={errors.terms ? true : undefined}
                  className="mt-0.5 size-5"
                />
                <span>Li e aceito os termos de uso e a política de privacidade.</span>
              </label>
              {errors.terms && <p className="text-sm font-medium text-destructive">{errors.terms.message}</p>}
            </div>
          )}
        />
        <Button type="submit" size="lg" className="w-full">Criar conta</Button>
      </form>
    </AuthLayout>
  );
}
