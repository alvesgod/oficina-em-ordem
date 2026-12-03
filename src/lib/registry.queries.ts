import { queryOptions } from "@tanstack/react-query";
import {
  getCustomer,
  getVehicle,
  listCustomers,
  listVehicles,
  quickSearch,
} from "./registry.functions";
import { listAgenda } from "./agenda.functions";
import { getDashboard } from "./dashboard.functions";
import { getShopSettings } from "./organization.functions";

export const customersOptions = (q: string) =>
  queryOptions({ queryKey: ["customers", q], queryFn: () => listCustomers({ data: { q } }) });
export const customerOptions = (id: string) =>
  queryOptions({ queryKey: ["customer", id], queryFn: () => getCustomer({ data: { id } }) });
export const vehiclesOptions = (q: string) =>
  queryOptions({ queryKey: ["vehicles", q], queryFn: () => listVehicles({ data: { q } }) });
export const vehicleOptions = (id: string) =>
  queryOptions({ queryKey: ["vehicle", id], queryFn: () => getVehicle({ data: { id } }) });
export const searchOptions = (q: string) =>
  queryOptions({
    queryKey: ["quick-search", q],
    queryFn: () => quickSearch({ data: { q } }),
    enabled: q.trim().length >= 2,
    staleTime: 30_000,
  });
export const agendaOptions = (from: string, days: number) =>
  queryOptions({
    queryKey: ["agenda", from, days],
    queryFn: () => listAgenda({ data: { from, days } }),
  });
export const dashboardOptions = () =>
  queryOptions({ queryKey: ["dashboard"], queryFn: () => getDashboard() });
export const settingsOptions = () =>
  queryOptions({ queryKey: ["shop-settings"], queryFn: () => getShopSettings() });

/** Keys touched when customers, vehicles, orders or appointments change. */
export const registryKeys = [
  ["customers"],
  ["customer"],
  ["vehicles"],
  ["vehicle"],
  ["quick-search"],
  ["dashboard"],
  ["agenda"],
  ["service-order-catalog"],
  ["service-orders"],
] as const;
