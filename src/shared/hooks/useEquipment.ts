import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { EquipmentService } from "@/features/admin/api/teams/equipments/equipment.api";
import { getQueryErrorMessage } from "@/shared/lib/query";
import type {
  CreateEquipmentDto,
  UpdateEquipmentDto,
  PaginationParams,
  Equipment,
  ApiResponse,
} from "@/shared/types";

const equipmentService = new EquipmentService();

export const equipmentKeys = {
  all: ["equipments"] as const,
  list: (params: PaginationParams) =>
    [...equipmentKeys.all, "list", params] as const,
  mine: (params: PaginationParams) =>
    [...equipmentKeys.all, "mine", params] as const,
  detail: (id: number) => [...equipmentKeys.all, "detail", id] as const,
};

// Hook de lectura paginada de todas las cuadrillas
export function useEquipmentsList(
  params: PaginationParams = { page: 1, limit: 10 },
) {
  const query = useQuery<ApiResponse<Equipment[]>>({
    queryKey: equipmentKeys.list(params),
    queryFn: ({ signal }) => equipmentService.getAllEquipments(params, signal),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    equipments: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener los equipos")
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de las cuadrillas del usuario autenticado
export function useMyEquipmentsList(
  params: PaginationParams = { page: 1, limit: 10 },
  enabled = true,
) {
  const query = useQuery<ApiResponse<Equipment[]>>({
    queryKey: equipmentKeys.mine(params),
    queryFn: ({ signal }) => equipmentService.getMyEquipments(params, signal),
    enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    equipments: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener los equipos del usuario")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de cuadrillas
export function useEquipmentMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: equipmentKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateEquipmentDto) =>
      equipmentService.createEquipment(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateEquipmentDto }) =>
      equipmentService.updateEquipment(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => equipmentService.deleteEquipment(id),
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
      ? getQueryErrorMessage(mutationError, "Error al guardar el equipo")
      : null,
    createEquipment: createMutation.mutateAsync,
    updateEquipment: (id: number, data: UpdateEquipmentDto) =>
      updateMutation.mutateAsync({ id, data }),
    deleteEquipment: deleteMutation.mutateAsync,
  };
}
