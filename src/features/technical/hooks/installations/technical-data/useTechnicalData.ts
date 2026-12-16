import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TechnicalDataService } from "@/features/technical/api/installations/technical-data/technical-data.api";
import { getQueryErrorMessage } from "@/shared/lib/query";
import type {
  PaginationParams,
  TechnicalData,
  ApiResponse,
} from "@/shared/types";

const technicalDataService = new TechnicalDataService();

export const technicalDataKeys = {
  all: ["technical-data"] as const,
  list: (params: PaginationParams) =>
    [...technicalDataKeys.all, "list", params] as const,
  detail: (id: number) => [...technicalDataKeys.all, "detail", id] as const,
};

// Hook de lectura paginada de datos técnicos
export function useTechnicalDataList(
  params: PaginationParams = { page: 1, limit: 10 },
) {
  const query = useQuery<ApiResponse<TechnicalData[]>>({
    queryKey: technicalDataKeys.list(params),
    queryFn: ({ signal }) =>
      technicalDataService.getAllTechnicalData(params, signal),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    technicalDataList: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener los datos técnicos")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de datos técnicos
export function useTechnicalDataMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: technicalDataKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      technicalDataService.createTechnicalData(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      technicalDataService.updateTechnicalData(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      technicalDataService.deleteTechnicalData(id),
    onSuccess: (res) => {
      if (res.success) invalidateList();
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
      ? getQueryErrorMessage(mutationError, "Error al guardar el dato técnico")
      : null,
    createTechnicalData: createMutation.mutateAsync,
    updateTechnicalData: (id: number, data: FormData) =>
      updateMutation.mutateAsync({ id, data }),
    deleteTechnicalData: deleteMutation.mutateAsync,
  };
}
