import { useState } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getOrganization, saveOrganization, shopSetupSchema } from "@/lib/organization.functions";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { Brand } from "@/components/system/brand";
import { FormField } from "@/components/system/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SHOP_SERVICES, UFS } from "@/config/brazil";
import { formatCEP, formatDocument, formatPhone } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/onboarding")({
  loader: async () => {
    const result = await getOrganization();
    if (result.organization.setup_completed) throw redirect({ to: "/app" });
    return result;
  },
  head: () => pageHead("Configurar oficina", "Informe os dados da sua oficina para começar a usar o sistema.", { noindex: true }),
  component: Onboarding,
});

const steps = ["Dados da oficina", "Endereço", "Serviços"] as const;

function Onboarding() {
  const { organization } = Route.useLoaderData();
  const navigate = useNavigate();
  const save = useServerFn(saveOrganization);
  const [name, setName] = useState(organization.name);
  const [legalName, setLegalName] = useState(organization.legal_name ?? "");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [uf, setUf] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);
  const [doc, setDoc] = useState("");
  const [phone, setPhone] = useState(formatPhone(organization.phone ?? ""));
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
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como sua oficina é conhecida" />
              </FormField>
              <FormField label="Razão social" className="sm:col-span-2">
                <Input value={legalName} onChange={(e) => setLegalName(e.target.value)} placeholder="Conforme o cartão CNPJ" />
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
              <FormField label="Rua / Avenida" required className="sm:col-span-4"><Input value={street} onChange={(e) => setStreet(e.target.value)} /></FormField>
              <FormField label="Número" required className="sm:col-span-2"><Input value={number} onChange={(e) => setNumber(e.target.value)} inputMode="numeric" /></FormField>
              <FormField label="Complemento" className="sm:col-span-4"><Input value={complement} onChange={(e) => setComplement(e.target.value)} placeholder="Galpão, sala, bloco…" /></FormField>
              <FormField label="Bairro" required className="sm:col-span-3"><Input value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} /></FormField>
              <FormField label="Cidade" required className="sm:col-span-2"><Input value={city} onChange={(e) => setCity(e.target.value)} /></FormField>
              <FormField label="UF" required className="sm:col-span-1">
                <Select value={uf} onValueChange={setUf}>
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

        {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button variant="outline" size="lg" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
            <ArrowLeft />Voltar
          </Button>
          {last ? (
            <Button size="lg" loading={saving} onClick={async () => {
              const parsed = shopSetupSchema.safeParse({ name, legal_name: legalName, document: doc.replace(/\D/g, ""), phone: phone.replace(/\D/g, ""), address: { cep: cep.replace(/\D/g, ""), street, number, complement, neighborhood, city, uf }, services });
              if (!parsed.success) { setError("Confira os dados obrigatórios da oficina e do endereço nas etapas anteriores."); return; }
              setSaving(true); setError("");
              try { await save({ data: parsed.data }); await navigate({ to: "/app" }); }
              catch { setError("Não foi possível salvar. Tente novamente."); }
              finally { setSaving(false); }
            }}>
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
