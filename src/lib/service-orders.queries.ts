import { queryOptions } from '@tanstack/react-query';
import { getOrder, getOrderCatalog, listOrders } from './service-orders.functions';
import type { OrderSearch } from './service-orders';
export const catalogOptions = () => queryOptions({ queryKey: ['service-order-catalog'], queryFn: () => getOrderCatalog() });
export const ordersOptions = (search: OrderSearch) => queryOptions({ queryKey: ['service-orders', search], queryFn: () => listOrders({ data: search }) });
export const orderOptions = (id: string) => queryOptions({ queryKey: ['service-order', id], queryFn: () => getOrder({ data: { id } }) });