import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialService } from "@/features/admin/api/materials/material/material.api";
import { getQueryErrorMessage } from "@/shared/lib/query";
import type {
  CreateMaterialDto,
  UpdatedMaterialDto,
  PaginationParams,
  Material,
  ApiResponse,
} from "@/shared/types";

const materialService = new MaterialService();

export const materialKeys = {
  all: ["materials"] as const,
  list: (params: PaginationParams) =>
    [...materialKeys.all, "list", params] as const,
  detail: (id: number) => [...materialKeys.all, "detail", id] as const,
};

// Hook de lectura paginada de materiales
export function useMaterialsList(params: PaginationParams = { page: 1, limit: 10 }) {
  const query = useQuery<ApiResponse<Material[]>>({
    queryKey: materialKeys.list(params),
    queryFn: ({ signal }) => materialService.getAllMaterials(params, signal),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    materials: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener los materiales")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de materiales
export function useMaterialMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: materialKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateMaterialDto) =>
      materialService.createMaterial(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatedMaterialDto }) =>
      materialService.updateMaterial(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => materialService.deleteMaterial(id),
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
      ? getQueryErrorMessage(mutationError, "Error al guardar el material")
      : null,
    createMaterial: createMutation.mutateAsync,
    updateMaterial: (id: number, data: UpdatedMaterialDto) =>
      updateMutation.mutateAsync({ id, data }),
    deleteMaterial: deleteMutation.mutateAsync,
  };
}
