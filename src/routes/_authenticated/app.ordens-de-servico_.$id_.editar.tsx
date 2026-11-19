import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { OrderForm } from '@/components/service-orders/order-form';
import { OrderRouteError, OrderRouteNotFound } from '@/components/service-orders/route-states';
import { LoadingState } from '@/components/system/states';
import { orderOptions, catalogOptions } from '@/lib/service-orders.queries';
import { pageHead } from '@/lib/seo';
export const Route = createFileRoute('/_authenticated/app/ordens-de-servico_/$id_/editar')({
  head: () => pageHead('Editar ordem de serviço', 'Atualize diagnóstico, itens, desconto e status da ordem.', { noindex: true }),
  loader: ({ params, context }) => Promise.all([context.queryClient.ensureQueryData(orderOptions(params.id)), context.queryClient.ensureQueryData(catalogOptions())]),
  component: Edit, errorComponent: OrderRouteError, notFoundComponent: OrderRouteNotFound, pendingComponent: LoadingState,
});
function Edit() { const { id } = Route.useParams(); const order = useSuspenseQuery(orderOptions(id)).data; return <OrderForm existing={order} key={`${id}-${order.revision}`} />; }