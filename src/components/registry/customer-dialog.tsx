import { useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { Input } from "@/components/ui/input";
import { formatDocument, formatPhone } from "@/lib/format";
import { customerInput, type CustomerInput } from "@/lib/registry";
import { saveCustomer } from "@/lib/registry.functions";
import { useRefreshRegistry } from "./refresh";

const blank: CustomerInput = { name: "", document: "", phone: "", email: "" };
export function CustomerDialog({
  trigger,
  customer,
  onSaved,
}: {
  trigger: ReactNode;
  customer?: CustomerInput & { id: string };
  onSaved?: (id: string) => void;
}) {
  const [value, setValue] = useState<CustomerInput>(() => ({
    ...blank,
    ...(customer ?? {}),
    document: customer?.document ?? "",
    phone: customer?.phone ?? "",
    email: customer?.email ?? "",
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = useServerFn(saveCustomer);
  const refresh = useRefreshRegistry();
  const set = (patch: Partial<CustomerInput>) => setValue((v) => ({ ...v, ...patch }));
  async function submit() {
    const parsed = customerInput.safeParse(value);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message])));
      return false;
    }
    setErrors({});
    try {
      const result = await save({ data: parsed.data });
      await refresh();
      toast.success(customer ? "Cliente atualizado" : "Cliente cadastrado");
      if (!customer) setValue(blank);
      onSaved?.(result.id);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar");
      return false;
    }
  }
  return (
    <FormDialog
      trigger={trigger}
      title={customer ? "Editar cliente" : "Novo cliente"}
      submitLabel={customer ? "Salvar" : "Cadastrar cliente"}
      onSubmit={submit}
    >
      <FormField label="Nome completo" required error={errors["name"]} className="sm:col-span-2">
        <Input
          autoFocus
          value={value.name}
          maxLength={120}
          onChange={(e) => set({ name: e.target.value })}
        />
      </FormField>
      <FormField label="Telefone / WhatsApp" error={errors["phone"]}>
        <Input
          type="tel"
          inputMode="numeric"
          placeholder="(00) 00000-0000"
          value={formatPhone(value.phone)}
          onChange={(e) => set({ phone: e.target.value.replace(/\D/g, "").slice(0, 11) })}
        />
      </FormField>
      <FormField label="CPF ou CNPJ" error={errors["document"]}>
        <Input
          inputMode="numeric"
          value={formatDocument(value.document)}
          onChange={(e) => set({ document: e.target.value.replace(/\D/g, "").slice(0, 14) })}
        />
      </FormField>
      <FormField label="E-mail" error={errors["email"]} className="sm:col-span-2">
        <Input
          type="email"
          value={value.email}
          maxLength={255}
          onChange={(e) => set({ email: e.target.value })}
        />
      </FormField>
    </FormDialog>
  );
}
