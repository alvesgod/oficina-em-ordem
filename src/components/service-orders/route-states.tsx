import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { ErrorState, EmptyState } from '@/components/system/states';
export function OrderRouteError({ error }: ErrorComponentProps) {
  const router = useRouter(); return <ErrorState description={error instanceof Error ? error.message : 'Não foi possível carregar'} onRetry={() => router.invalidate()} />;
}
export function OrderRouteNotFound() { return <EmptyState title="Ordem não encontrada" />; }