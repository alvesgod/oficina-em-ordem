import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { agendaInput, todayLocal, type AgendaInput } from "@/lib/registry";
import { saveAgendaEvent } from "@/lib/agenda.functions";
import { customersOptions, vehiclesOptions } from "@/lib/registry.queries";
import { useRefreshRegistry } from "./refresh";

const NONE = "none";
export const VISIT_TYPES = [
  "Revisão",
  "Orçamento",
  "Troca de óleo",
  "Freios",
  "Suspensão",
  "Elétrica",
  "Ar-condicionado",
  "Retorno / garantia",
] as const;

export function AgendaDialog({
  trigger,
  event,
  defaults,
}: {
  trigger: ReactNode;
  event?: AgendaInput & { id: string };
  defaults?: Partial<AgendaInput>;
}) {
  const blank: AgendaInput = {
    title: "",
    date: todayLocal(),
    time: "08:00",
    duration_minutes: 60,
    customer_id: null,
    vehicle_id: null,
    notes: "",
    status: "scheduled",
  };
  const [value, setValue] = useState<AgendaInput>(() => ({ ...blank, ...defaults, ...event }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const customers = useQuery(customersOptions(""));
  const vehicles = useQuery(vehiclesOptions(""));
  const save = useServerFn(saveAgendaEvent);
  const refresh = useRefreshRegistry();
  const set = (patch: Partial<AgendaInput>) => setValue((v) => ({ ...v, ...patch }));
  async function submit() {
    const parsed = agendaInput.safeParse(value);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message])));
      return false;
    }
    setErrors({});
    try {
      await save({ data: parsed.data });
      await refresh();
      toast.success(event ? "Compromisso atualizado" : "Visita marcada");
      if (!event) setValue({ ...blank, ...defaults });
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar");
      return false;
    }
  }
  const ownVehicles = vehicles.data?.filter((v) => v.customer_id === value.customer_id) ?? [];
  return (
    <FormDialog
      trigger={trigger}
      title={event ? "Editar compromisso" : "Marcar visita"}
      submitLabel={event ? "Salvar" : "Marcar visita"}
      onSubmit={submit}
    >
      <FormField
        label="O que vai ser feito"
        required
        error={errors["title"]}
        className="sm:col-span-2"
      >
        <div>
          <Input
            list="visit-types"
            value={value.title}
            maxLength={120}
            placeholder="Ex.: Revisão, orçamento de freio…"
            onChange={(e) => set({ title: e.target.value })}
          />
          <datalist id="visit-types">
            {VISIT_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
      </FormField>
      <FormField label="Dia" required error={errors["date"]}>
        <Input type="date" value={value.date} onChange={(e) => set({ date: e.target.value })} />
      </FormField>
      <FormField label="Horário" required error={errors["time"]}>
        <Input
          type="time"
          step={900}
          value={value.time}
          onChange={(e) => set({ time: e.target.value })}
        />
      </FormField>
      <FormField label="Cliente">
        <Select
          value={value.customer_id ?? NONE}
          onValueChange={(id) => set({ customer_id: id === NONE ? null : id, vehicle_id: null })}
        >
          <SelectTrigger aria-label="Cliente">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>Sem cadastro</SelectItem>
            {customers.data?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label="Veículo" error={errors["vehicle_id"]}>
        <Select
          value={value.vehicle_id ?? NONE}
          onValueChange={(id) => set({ vehicle_id: id === NONE ? null : id })}
          disabled={!value.customer_id}
        >
          <SelectTrigger aria-label="Veículo">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>Não informado</SelectItem>
            {ownVehicles.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.plate} · {v.model ?? ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label="Observação" className="sm:col-span-2">
        <Textarea
          rows={2}
          value={value.notes}
          maxLength={2000}
          placeholder="Ex.: cliente vem às 8h e espera"
          onChange={(e) => set({ notes: e.target.value })}
        />
      </FormField>
    </FormDialog>
  );
}
