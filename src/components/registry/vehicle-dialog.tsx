import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { vehicleInput, type VehicleInput } from "@/lib/registry";
import { saveVehicle } from "@/lib/registry.functions";
import { customersOptions } from "@/lib/registry.queries";
import { useRefreshRegistry } from "./refresh";

type Initial = Partial<VehicleInput> & { customer_id?: string };
export function VehicleDialog({
  trigger,
  vehicle,
  onSaved,
}: {
  trigger: ReactNode;
  vehicle?: Initial;
  onSaved?: (id: string) => void;
}) {
  const blank = { plate: "", make: "", model: "", year: null, mileage: null, customer_id: "" };
  const [value, setValue] = useState<Initial>(() => ({
    ...blank,
    ...vehicle,
    make: vehicle?.make ?? "",
    model: vehicle?.model ?? "",
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const customers = useQuery(customersOptions(""));
  const save = useServerFn(saveVehicle);
  const refresh = useRefreshRegistry();
  const set = (patch: Partial<Initial>) => setValue((v) => ({ ...v, ...patch }));
  const editing = Boolean(vehicle?.id);
  async function submit() {
    const parsed = vehicleInput.safeParse(value);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message])));
      return false;
    }
    setErrors({});
    try {
      const result = await save({ data: parsed.data });
      await refresh();
      toast.success(editing ? "Veículo atualizado" : "Veículo cadastrado");
      if (!editing) setValue({ ...blank, customer_id: vehicle?.customer_id ?? "" });
      onSaved?.(result.id);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar");
      return false;
    }
  }
  const num = (v: string) => (v ? Number(v.replace(/\D/g, "")) : null);
  return (
    <FormDialog
      trigger={trigger}
      title={editing ? "Editar veículo" : "Novo veículo"}
      submitLabel={editing ? "Salvar" : "Cadastrar veículo"}
      onSubmit={submit}
    >
      <FormField label="Placa" required error={errors["plate"]} hint="Mercosul ou modelo antigo">
        <Input
          className="font-mono uppercase"
          value={value.plate ?? ""}
          maxLength={7}
          placeholder="ABC1D23"
          onChange={(e) => set({ plate: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })}
        />
      </FormField>
      <FormField label="Cliente (dono)" required error={errors["customer_id"]}>
        <Select
          {...(value.customer_id ? { value: value.customer_id } : {})}
          onValueChange={(customer_id) => set({ customer_id })}
          disabled={customers.isLoading}
        >
          <SelectTrigger aria-label="Cliente">
            <SelectValue placeholder={customers.isLoading ? "Carregando…" : "Escolha o cliente"} />
          </SelectTrigger>
          <SelectContent>
            {customers.data?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label="Marca" error={errors["make"]}>
        <Input
          value={value.make ?? ""}
          maxLength={120}
          placeholder="Ex.: Volkswagen"
          onChange={(e) => set({ make: e.target.value })}
        />
      </FormField>
      <FormField label="Modelo" error={errors["model"]}>
        <Input
          value={value.model ?? ""}
          maxLength={120}
          placeholder="Ex.: Gol 1.0"
          onChange={(e) => set({ model: e.target.value })}
        />
      </FormField>
      <FormField label="Ano" error={errors["year"]}>
        <Input
          inputMode="numeric"
          maxLength={4}
          value={value.year ?? ""}
          onChange={(e) => set({ year: num(e.target.value) })}
        />
      </FormField>
      <FormField label="Quilometragem atual" error={errors["mileage"]}>
        <Input
          inputMode="numeric"
          value={value.mileage ?? ""}
          onChange={(e) => set({ mileage: num(e.target.value) })}
        />
      </FormField>
    </FormDialog>
  );
}
