import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ClipboardList, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { DataTable, type Column } from '@/components/system/data-table';
import { PageHeader } from '@/components/system/page-header';
import { EmptyState, LoadingState } from '@/components/system/states';
import { OrderRouteError, OrderRouteNotFound } from '@/components/service-orders/route-states';
import { ResendWhatsAppButton } from '@/components/service-orders/share-order';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatBRL, formatDate, formatPlate } from '@/lib/format';
import { pageHead } from '@/lib/seo';
import { orderSearchSchema, orderStatuses, orderLabels } from '@/lib/service-orders';
import { ordersOptions } from '@/lib/service-orders.queries';
import type { listOrders } from '@/lib/service-orders.functions';

export const Route = createFileRoute('/_authenticated/app/ordens-de-servico')({
  head: () => pageHead('Ordens de serviço', 'Orçamentos, aprovações e serviços em execução na oficina.', { noindex: true }),
  validateSearch: (search): Partial<import('@/lib/service-orders').OrderSearch> => orderSearchSchema.parse(search),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(ordersOptions(orderSearchSchema.parse(deps))),
  component: Orders, errorComponent: OrderRouteError, notFoundComponent: OrderRouteNotFound, pendingComponent: LoadingState,
});
type Row = Awaited<ReturnType<typeof listOrders>>['rows'][number];
const columns: Column<Row>[] = [
  { key: 'number', header: 'Nº', cell: row => <Link className="font-semibold text-primary underline-offset-4 hover:underline" to="/app/ordens-de-servico/$id" params={{ id: row.id }}>#{row.number}</Link> },
  { key: 'customer', header: 'Cliente', cell: row => <Link to="/app/ordens-de-servico/$id" params={{ id: row.id }} className="block max-w-48 break-words">{row.customer.name}</Link> },
  { key: 'vehicle', header: 'Veículo', cell: row => formatPlate(row.vehicle.plate), hideOnMobile: true },
  { key: 'status', header: 'Status', cell: row => <Badge variant="neutral" className="max-w-44 whitespace-normal">{orderLabels[row.status as keyof typeof orderLabels]}</Badge> },
  { key: 'date', header: 'Abertura', cell: row => formatDate(row.created_at), hideOnMobile: true },
  { key: 'total', header: 'Total', cell: row => formatBRL(row.total), align: 'right' },
  { key: 'actions', header: '', cell: row => row.status === 'awaiting_approval' ? <ResendWhatsAppButton id={row.id} number={row.number} /> : null, align: 'right' },
];
function Orders() {
  const search = orderSearchSchema.parse(Route.useSearch()); const navigate = Route.useNavigate(); const { rows, count, advanced } = useSuspenseQuery(ordersOptions(search)).data;
  const change = (patch: Partial<typeof search>) => navigate({ search: old => ({ ...old, ...patch, page: patch.page ?? 1 }), replace: true });
  const create = <Button asChild><Link to="/app/ordens-de-servico/nova"><Plus />Nova ordem de serviço</Link></Button>;
  return <div className="space-y-6"><PageHeader title="Ordens de serviço" description="Acompanhe cada veículo do orçamento à entrega." actions={create} />
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Input aria-label="Buscar ordens" placeholder="Número, cliente ou placa" value={search.q} maxLength={120} onChange={e => change({ q: e.target.value })} /><Select value={search.status} onValueChange={status => change({ status: status as typeof search.status })}><SelectTrigger aria-label="Filtrar por status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos os status</SelectItem>{orderStatuses.map(status => <SelectItem key={status} value={status}>{orderLabels[status]}</SelectItem>)}</SelectContent></Select>{advanced && <><label className="space-y-1 text-sm">Abertura a partir de<Input aria-label="Abertura a partir de" type="date" value={search.from} onChange={e => change({ from: e.target.value })} /></label><label className="space-y-1 text-sm">Abertura até<Input aria-label="Abertura até" type="date" value={search.until} onChange={e => change({ until: e.target.value })} /></label></>}</div>
    <DataTable columns={columns} rows={rows} getRowId={row => row.id} empty={<EmptyState icon={ClipboardList} title={search.q || search.status !== 'all' ? 'Nenhuma ordem encontrada' : 'Nenhuma ordem cadastrada'} action={create} />} />
    <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>{count} ordens · Página {search.page} de {Math.max(1, Math.ceil(count / 20))}</span><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Página anterior" disabled={search.page <= 1} onClick={() => change({ page: search.page - 1 })}><ChevronLeft /></Button><Button variant="outline" size="icon" aria-label="Próxima página" disabled={search.page * 20 >= count} onClick={() => change({ page: search.page + 1 })}><ChevronRight /></Button></div></div>
  </div>;
}
