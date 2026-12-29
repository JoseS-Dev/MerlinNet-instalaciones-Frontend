import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ClientService } from "@/features/seller/api/sales/client/client.api";
import { getQueryErrorMessage, mutationSucceeded } from "@/shared/lib/query";
import { resolveApiAssetUrl } from "@/shared/lib/function";
import type {
  Client,
  ApiResponse,
  PaginationParams,
  StorageAssetUrl,
} from "@/shared/types";

const clientService = new ClientService();

// Las URLs firmadas de S3 caducan (5 minutos por defecto en el backend)
const ASSET_URL_STALE_TIME = 4 * 60_000;

export const clientKeys = {
  all: ["clients"] as const,
  list: (params: PaginationParams) =>
    [...clientKeys.all, "list", params] as const,
  detail: (id: number) => [...clientKeys.all, "detail", id] as const,
  identificationUrl: (id: number) =>
    [...clientKeys.all, "identification-url", id] as const,
};

// Hook de lectura paginada de clientes
export function useClientsList(
  params: PaginationParams = { page: 1, limit: 10 },
  enabled = true,
) {
  const query = useQuery<ApiResponse<Client[]>>({
    queryKey: clientKeys.list(params),
    queryFn: ({ signal }) => clientService.getAllClients(params, signal),
    enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    clients: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener los clientes")
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de un cliente por su ID
export function useClientDetail(id: number | undefined, enabled = true) {
  const query = useQuery<ApiResponse<Client>>({
    queryKey: clientKeys.detail(id ?? 0),
    queryFn: ({ signal }) =>
      clientService.getClientById(id as number, signal),
    enabled: Boolean(id) && enabled,
    staleTime: 30_000,
  });

  return {
    client: query.data?.data ?? null,
    loading: Boolean(id) && enabled && (query.isPending || query.isFetching),
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener el cliente")
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de la foto de la cédula de un cliente. El backend puede
// guardarla en disco o en S3 y devuelve la URL pública o firmada.
export function useClientIdentificationUrl(
  id: number | undefined,
  enabled = true,
) {
  const query = useQuery<string | null>({
    queryKey: clientKeys.identificationUrl(id ?? 0),
    queryFn: async () => {
      const response: ApiResponse<StorageAssetUrl> =
        await clientService.getClientPhotoUrl(id as number);
      const url = response?.data?.url;

      return url ? resolveApiAssetUrl(url) : null;
    },
    enabled: Boolean(id) && enabled,
    staleTime: ASSET_URL_STALE_TIME,
  });

  return {
    identificationUrl: query.data ?? null,
    loading: Boolean(id) && enabled && query.isPending,
    error: query.error
      ? getQueryErrorMessage(
          query.error,
          "Error al obtener la foto de la cédula del cliente",
        )
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de clientes
export function useClientMutations() {
  const queryClient = useQueryClient();

  // Invalida la lista, los detalles y las URLs de la cédula en caché
  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: clientKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => clientService.createClient(data),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateAll();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      clientService.updateClient(id, data),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateAll();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => clientService.deleteClient(id),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateAll();
    },
  });

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const mutationError =
    createMutation.error || updateMutation.error || deleteMutation.error;

  return {
    loading: isMutating,
    error: mutationError
      ? getQueryErrorMessage(mutationError, "Error al guardar el cliente")
      : null,
    createClient: createMutation.mutateAsync,
    updateClient: (id: number, data: FormData) =>
      updateMutation.mutateAsync({ id, data }),
    deleteClient: deleteMutation.mutateAsync,
  };
}
