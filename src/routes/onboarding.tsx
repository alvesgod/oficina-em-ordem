import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { Brand } from "@/components/system/brand";
import { FormField } from "@/components/system/form-field";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SHOP_SERVICES, UFS } from "@/config/brazil";
import { formatCEP, formatDocument, formatPhone } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => pageHead("Configurar oficina", "Informe os dados da sua oficina para começar a usar o sistema.", { noindex: true }),
  component: Onboarding,
});

const steps = ["Dados da oficina", "Endereço", "Serviços"] as const;

function Onboarding() {
  const [step, setStep] = useState(0);
  const [doc, setDoc] = useState("");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  const [services, setServices] = useState<string[]>([]);
  const last = step === steps.length - 1;

  const toggle = (s: string) => setServices((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <Button variant="ghost" asChild><Link to="/app">Fazer depois</Link></Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-primary">Etapa {step + 1} de {steps.length}</p>
          <h1 className="text-3xl font-bold text-foreground">Vamos configurar sua oficina</h1>
          <p className="text-base text-muted-foreground">Essas informações aparecem nas ordens de serviço e nos recibos.</p>
        </div>

        <ol className="mt-8 grid grid-cols-3 gap-2" aria-label="Etapas">
          {steps.map((label, i) => (
            <li key={label} className="space-y-2">
              <div className={cn("h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-border")} />
              <p className={cn("flex items-center gap-1 text-sm font-medium", i === step ? "text-foreground" : "text-muted-foreground")}>
                {i < step && <Check className="size-4 text-success" aria-hidden />}
                {label}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 rounded-lg border bg-card p-5 shadow-card sm:p-8">
          {step === 0 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Nome fantasia" required className="sm:col-span-2">
                <Input placeholder="Como sua oficina é conhecida" />
              </FormField>
              <FormField label="Razão social" className="sm:col-span-2">
                <Input placeholder="Conforme o cartão CNPJ" />
              </FormField>
              <FormField label="CNPJ ou CPF" required>
                <Input inputMode="numeric" placeholder="00.000.000/0000-00" value={doc} onChange={(e) => setDoc(formatDocument(e.target.value))} />
              </FormField>
              <FormField label="Telefone / WhatsApp" required>
                <Input type="tel" inputMode="numeric" placeholder="(00) 00000-0000" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} />
              </FormField>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-5 sm:grid-cols-6">
              <FormField label="CEP" required className="sm:col-span-2">
                <Input inputMode="numeric" placeholder="00000-000" value={cep} onChange={(e) => setCep(formatCEP(e.target.value))} />
              </FormField>
              <FormField label="Rua / Avenida" required className="sm:col-span-4"><Input /></FormField>
              <FormField label="Número" required className="sm:col-span-2"><Input inputMode="numeric" /></FormField>
              <FormField label="Complemento" className="sm:col-span-4"><Input placeholder="Galpão, sala, bloco…" /></FormField>
              <FormField label="Bairro" required className="sm:col-span-3"><Input /></FormField>
              <FormField label="Cidade" required className="sm:col-span-2"><Input /></FormField>
              <FormField label="UF" required className="sm:col-span-1">
                <Select>
                  <SelectTrigger><SelectValue placeholder="UF" /></SelectTrigger>
                  <SelectContent>{UFS.map((uf) => <SelectItem key={uf} value={uf}>{uf}</SelectItem>)}</SelectContent>
                </Select>
              </FormField>
            </div>
          )}

          {step === 2 && (
            <fieldset className="space-y-4">
              <legend className="text-base font-semibold text-foreground">Quais serviços sua oficina oferece?</legend>
              <p className="text-sm text-muted-foreground">Usamos isso para sugerir lembretes de manutenção. Você pode mudar depois.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {SHOP_SERVICES.map((s) => (
                  <label key={s} className={cn("flex cursor-pointer items-center gap-3 rounded-md border p-4 text-base transition-colors", services.includes(s) ? "border-primary bg-primary-soft" : "hover:bg-muted")}>
                    <Checkbox checked={services.includes(s)} onCheckedChange={() => toggle(s)} className="size-5" />
                    {s}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button variant="outline" size="lg" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
            <ArrowLeft />Voltar
          </Button>
          {last ? (
            <Button size="lg" onClick={() => notifyNotAvailableYet("Salvar os dados da oficina")}>
              <Check />Concluir configuração
            </Button>
          ) : (
            <Button size="lg" onClick={() => setStep((s) => s + 1)}>Continuar<ArrowRight /></Button>
          )}
        </div>
      </main>
    </div>
  );
}
