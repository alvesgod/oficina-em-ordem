import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { OrderDetailView } from '@/components/service-orders/order-detail';
import { OrderRouteError, OrderRouteNotFound } from '@/components/service-orders/route-states';
import { LoadingState } from '@/components/system/states';
import { orderOptions } from '@/lib/service-orders.queries';
import { pageHead } from '@/lib/seo';
export const Route = createFileRoute('/_authenticated/app/ordens-de-servico_/$id')({
  head: () => pageHead('Detalhes da ordem de serviço', 'Cliente, veículo, serviços, valores e histórico da ordem.', { noindex: true }),
  loader: ({ params, context }) => context.queryClient.ensureQueryData(orderOptions(params.id)),
  component: Detail, errorComponent: OrderRouteError, notFoundComponent: OrderRouteNotFound, pendingComponent: LoadingState,
});
function Detail() { const { id } = Route.useParams(); const order = useSuspenseQuery(orderOptions(id)).data; return <OrderDetailView order={order} />; }