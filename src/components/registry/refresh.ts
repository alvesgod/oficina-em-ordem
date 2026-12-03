import { useQueryClient } from "@tanstack/react-query";
import { registryKeys } from "@/lib/registry.queries";
/** Invalidates only the registry-related caches instead of the whole query client. */
export function useRefreshRegistry() {
  const client = useQueryClient();
  return () =>
    Promise.all(
      registryKeys.map((queryKey) => client.invalidateQueries({ queryKey: [...queryKey] })),
    );
}
