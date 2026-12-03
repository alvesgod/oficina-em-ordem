import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Save } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/system/form-field";
import { Notice } from "@/components/system/notice";
import { PageHeader } from "@/components/system/page-header";
import { SectionCard } from "@/components/system/section-card";
import { LoadingState } from "@/components/system/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { UFS } from "@/config/brazil";
import { formatCEP, formatDocument, formatPhone } from "@/lib/format";
import { saveShopSettings, shopSetupSchema } from "@/lib/organization.functions";
import { quoteSettingsSchema } from "@/lib/registry";
import { settingsOptions } from "@/lib/registry.queries";
import { saveOrderLogo } from "@/lib/service-orders.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/configuracoes")({
  head: () =>
    pageHead("Configurações", "Dados da oficina e do orçamento em PDF.", { noindex: true }),
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsOptions()),
  pendingComponent: LoadingState,
  component: Configuracoes,
});

function Configuracoes() {
  const { organization: o, quote: q, canEdit } = useSuspenseQuery(settingsOptions()).data;
  const a = (o.address ?? {}) as Record<string, string>;
  const [shop, setShop] = useState({
    name: o.name,
    legal_name: o.legal_name ?? "",
    document: o.document ?? "",
    phone: o.phone ?? "",
    address: {
      cep: a["cep"] ?? "",
      street: a["street"] ?? "",
      number: a["number"] ?? "",
      complement: a["complement"] ?? "",
      neighborhood: a["neighborhood"] ?? "",
      city: a["city"] ?? "",
      uf: a["uf"] ?? "",
    },
    services: o.services ?? [],
  });
  const [quote, setQuote] = useState(q);
  const [logo, setLogo] = useState(o.logo_data);
  const [saving, setSaving] = useState(false);
  const save = useServerFn(saveShopSettings);
  const logoSave = useServerFn(saveOrderLogo);
  const client = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const addr = (patch: Partial<typeof shop.address>) =>
    setShop((s) => ({ ...s, address: { ...s.address, ...patch } }));

  async function submit() {
    const parsedShop = shopSetupSchema.safeParse(shop);
    const parsedQuote = quoteSettingsSchema.safeParse(quote);
    if (!parsedShop.success) {
      toast.error(parsedShop.error.issues[0]?.message ?? "Confira os dados da oficina");
      return;
    }
    if (!parsedQuote.success) {
      toast.error("Confira as opções do orçamento");
      return;
    }
    setSaving(true);
    try {
      await save({ data: { shop: parsedShop.data, quote: parsedQuote.data } });
      await Promise.all([
        client.invalidateQueries({ queryKey: ["shop-settings"] }),
        client.invalidateQueries({ queryKey: ["service-order"] }),
      ]);
      toast.success("Configurações salvas");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar");
    } finally {
      setSaving(false);
    }
  }
  async function uploadLogo(f?: File) {
    if (!f) return;
    if (!["image/png", "image/jpeg"].includes(f.type) || f.size > 500000) {
      toast.error("Use PNG ou JPEG de até 500 KB");
      return;
    }
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => (typeof r.result === "string" ? resolve(r.result) : reject(new Error()));
        r.onerror = reject;
        r.readAsDataURL(f);
      });
      const img = new Image();
      img.src = data;
      await img.decode();
      await logoSave({ data: { logo: data } });
      setLogo(data);
      await client.invalidateQueries({ queryKey: ["service-order"] });
      toast.success("Logo salva. Ela já aparece nos próximos PDFs.");
    } catch {
      toast.error("Não foi possível salvar a imagem");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configurações"
        description="O que aparece no orçamento que o seu cliente recebe."
        actions={
          canEdit && (
            <Button loading={saving} onClick={submit}>
              <Save />
              Salvar
            </Button>
          )
        }
      />
      {!canEdit && (
        <Notice tone="warning" title="Somente leitura">
          Apenas o dono ou administrador da oficina pode alterar estes dados.
        </Notice>
      )}

      <SectionCard title="Logo da oficina" description="Aparece no topo de todo orçamento em PDF.">
        <div className="flex items-center gap-5">
          <div className="grid size-24 place-items-center overflow-hidden rounded-lg border bg-muted">
            {logo ? (
              <img src={logo} alt="Logo da oficina" className="size-full object-contain" />
            ) : (
              <ImagePlus className="size-8 text-muted-foreground" aria-hidden />
            )}
          </div>
          <input
            ref={file}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={(e) => uploadLogo(e.target.files?.[0])}
          />
          <Button variant="outline" disabled={!canEdit} onClick={() => file.current?.click()}>
            <ImagePlus />
            {logo ? "Trocar logo" : "Enviar logo"}
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="Dados da oficina">
        <fieldset disabled={!canEdit} className="grid gap-5 sm:grid-cols-6">
          <FormField label="Nome da oficina" required className="sm:col-span-3">
            <Input value={shop.name} onChange={(e) => setShop({ ...shop, name: e.target.value })} />
          </FormField>
          <FormField label="Razão social" className="sm:col-span-3">
            <Input
              value={shop.legal_name}
              onChange={(e) => setShop({ ...shop, legal_name: e.target.value })}
            />
          </FormField>
          <FormField label="CNPJ ou CPF" required className="sm:col-span-3">
            <Input
              inputMode="numeric"
              value={formatDocument(shop.document)}
              onChange={(e) =>
                setShop({ ...shop, document: e.target.value.replace(/\D/g, "").slice(0, 14) })
              }
            />
          </FormField>
          <FormField label="Telefone / WhatsApp" required className="sm:col-span-3">
            <Input
              type="tel"
              inputMode="numeric"
              value={formatPhone(shop.phone)}
              onChange={(e) =>
                setShop({ ...shop, phone: e.target.value.replace(/\D/g, "").slice(0, 11) })
              }
            />
          </FormField>
          <FormField label="CEP" required className="sm:col-span-2">
            <Input
              inputMode="numeric"
              value={formatCEP(shop.address.cep)}
              onChange={(e) => addr({ cep: e.target.value.replace(/\D/g, "").slice(0, 8) })}
            />
          </FormField>
          <FormField label="Rua / Avenida" required className="sm:col-span-4">
            <Input value={shop.address.street} onChange={(e) => addr({ street: e.target.value })} />
          </FormField>
          <FormField label="Número" required className="sm:col-span-2">
            <Input value={shop.address.number} onChange={(e) => addr({ number: e.target.value })} />
          </FormField>
          <FormField label="Complemento" className="sm:col-span-4">
            <Input
              value={shop.address.complement}
              onChange={(e) => addr({ complement: e.target.value })}
            />
          </FormField>
          <FormField label="Bairro" required className="sm:col-span-3">
            <Input
              value={shop.address.neighborhood}
              onChange={(e) => addr({ neighborhood: e.target.value })}
            />
          </FormField>
          <FormField label="Cidade" required className="sm:col-span-2">
            <Input value={shop.address.city} onChange={(e) => addr({ city: e.target.value })} />
          </FormField>
          <FormField label="UF" required className="sm:col-span-1">
            <Select
              {...(shop.address.uf ? { value: shop.address.uf } : {})}
              onValueChange={(uf) => addr({ uf })}
            >
              <SelectTrigger aria-label="UF">
                <SelectValue placeholder="UF" />
              </SelectTrigger>
              <SelectContent>
                {UFS.map((uf) => (
                  <SelectItem key={uf} value={uf}>
                    {uf}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </fieldset>
      </SectionCard>

      <SectionCard
        title="Orçamento em PDF"
        description="Deixa o seu orçamento com cara de oficina grande."
      >
        <fieldset disabled={!canEdit} className="grid gap-5 sm:grid-cols-2">
          <FormField label="Validade do orçamento (dias)" hint="0 = não mostrar">
            <Input
              type="number"
              min={0}
              max={365}
              value={quote.quote_validity_days}
              onChange={(e) => setQuote({ ...quote, quote_validity_days: Number(e.target.value) })}
            />
          </FormField>
          <FormField label="Garantia do serviço (dias)" hint="0 = não mostrar">
            <Input
              type="number"
              min={0}
              max={3650}
              value={quote.warranty_days}
              onChange={(e) => setQuote({ ...quote, warranty_days: Number(e.target.value) })}
            />
          </FormField>
          <label className="flex cursor-pointer items-center justify-between gap-6 rounded-md border p-4 sm:col-span-2">
            <span>
              <span className="block font-medium">Espaço para assinatura do cliente</span>
              <span className="block text-sm text-muted-foreground">
                O cliente assina aprovando o orçamento.
              </span>
            </span>
            <Switch
              checked={quote.show_signature}
              onCheckedChange={(show_signature) => setQuote({ ...quote, show_signature })}
            />
          </label>
          <FormField
            label="Mensagem no rodapé"
            className="sm:col-span-2"
            hint="Ex.: Aceitamos Pix e cartão. Obrigado pela preferência!"
          >
            <Textarea
              rows={2}
              maxLength={500}
              value={quote.quote_footer}
              onChange={(e) => setQuote({ ...quote, quote_footer: e.target.value })}
            />
          </FormField>
        </fieldset>
      </SectionCard>
      {canEdit && (
        <div className="flex justify-end">
          <Button size="lg" loading={saving} onClick={submit}>
            <Save />
            Salvar configurações
          </Button>
        </div>
      )}
    </div>
  );
}
