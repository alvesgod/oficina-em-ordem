import { createFileRoute } from '@tanstack/react-router';
import { OrderForm } from '@/components/service-orders/order-form';
import { OrderRouteError, OrderRouteNotFound } from '@/components/service-orders/route-states';
import { LoadingState } from '@/components/system/states';
import { catalogOptions } from '@/lib/service-orders.queries';
import { pageHead } from '@/lib/seo';
export const Route = createFileRoute('/_authenticated/app/ordens-de-servico_/nova')({
  head: () => pageHead('Nova ordem de serviço', 'Registre a entrada, diagnóstico, serviços e peças.', { noindex: true }),
  validateSearch: (search: Record<string, unknown>): { customer?: string; vehicle?: string } => ({
    ...(typeof search['customer'] === 'string' ? { customer: search['customer'] } : {}),
    ...(typeof search['vehicle'] === 'string' ? { vehicle: search['vehicle'] } : {}),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions()),
  component: NewOrder, errorComponent: OrderRouteError, notFoundComponent: OrderRouteNotFound, pendingComponent: LoadingState,
});
function NewOrder() { return <OrderForm preset={Route.useSearch()} />; }
