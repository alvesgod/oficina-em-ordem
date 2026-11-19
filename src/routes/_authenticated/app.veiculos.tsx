import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Car, Plus } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { PageHeader } from "@/components/system/page-header";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { SearchInput } from "@/components/system/search-input";
import { EmptyState } from "@/components/system/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPlate } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/veiculos")({
  head: () => pageHead("Veículos", "Veículos atendidos pela oficina, com placa, modelo e quilometragem.", { noindex: true }),
  component: Veiculos,
});

type VehicleRow = { id: string; plate: string; model: string; year: number; owner: string; mileage: number };

const km = new Intl.NumberFormat("pt-BR");

const columns: Column<VehicleRow>[] = [
  { key: "plate", header: "Placa", cell: (r) => <span className="rounded border bg-muted px-2 py-0.5 font-mono font-semibold">{formatPlate(r.plate)}</span> },
  { key: "model", header: "Marca / modelo", cell: (r) => r.model },
  { key: "year", header: "Ano", cell: (r) => r.year, hideOnMobile: true },
  { key: "owner", header: "Cliente", cell: (r) => r.owner, hideOnMobile: true },
  { key: "mileage", header: "Km atual", cell: (r) => `${km.format(r.mileage)} km`, align: "right", hideOnMobile: true },
];

function NewVehicleDialog() {
  const [plate, setPlate] = useState("");
  return (
    <FormDialog
      trigger={<Button><Plus />Novo veículo</Button>}
      title="Novo veículo"
      submitLabel="Cadastrar veículo"
      onSubmit={() => notifyNotAvailableYet("O cadastro de veículos")}
    >
      <FormField label="Placa" required hint="Mercosul ou modelo antigo.">
        <Input className="font-mono uppercase" placeholder="ABC1D23" value={plate} onChange={(e) => setPlate(formatPlate(e.target.value))} />
      </FormField>
      <FormField label="Cliente" required><Input placeholder="Busque pelo nome" /></FormField>
      <FormField label="Marca" required><Input placeholder="Ex.: Volkswagen" /></FormField>
      <FormField label="Modelo" required><Input placeholder="Ex.: Gol 1.0" /></FormField>
      <FormField label="Ano"><Input inputMode="numeric" placeholder="Ex.: 2019" /></FormField>
      <FormField label="Cor"><Input /></FormField>
      <FormField label="Quilometragem atual"><Input inputMode="numeric" placeholder="Ex.: 45000" /></FormField>
      <FormField label="Chassi"><Input className="font-mono uppercase" /></FormField>
    </FormDialog>
  );
}

function Veiculos() {
  return (
    <div className="space-y-6">
      <PageHeader title="Veículos" description="Histórico de cada carro que passa pela oficina." actions={<NewVehicleDialog />} />
      <DataTable<VehicleRow>
        columns={columns}
        rows={[]}
        getRowId={(r) => r.id}
        toolbar={<SearchInput label="Buscar veículos" placeholder="Buscar por placa, modelo ou cliente" />}
        empty={
          <EmptyState
            icon={Car}
            title="Nenhum veículo cadastrado"
            description="Cadastre veículos para registrar quilometragem e histórico de serviços."
            action={<NewVehicleDialog />}
          />
        }
      />
    </div>
  );
}
