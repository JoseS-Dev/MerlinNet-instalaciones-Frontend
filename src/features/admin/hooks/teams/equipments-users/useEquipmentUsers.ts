import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { EquipmentUserService } from "@/features/admin/api/teams/equipments-users/equipment-users.api";
import { getQueryErrorMessage, mutationSucceeded } from "@/shared/lib/query";
import type {
  CreateEquipmentUserDto,
  PaginationParams,
  EquipmentUser,
  ApiResponse,
} from "@/shared/types";

const equipmentUserService = new EquipmentUserService();

export const equipmentUserKeys = {
  all: ["equipment-users"] as const,
  list: (params: PaginationParams) =>
    [...equipmentUserKeys.all, "list", params] as const,
  byEquipment: (equipmentId: number, params: PaginationParams) =>
    [...equipmentUserKeys.all, "equipment", equipmentId, params] as const,
};

// Hook de lectura paginada de relaciones equipo-usuario
export function useEquipmentUsersList(
  params: PaginationParams = { page: 1, limit: 10 },
) {
  const query = useQuery<ApiResponse<EquipmentUser[]>>({
    queryKey: equipmentUserKeys.list(params),
    queryFn: ({ signal }) =>
      equipmentUserService.getAllEquipmentUsers(params, signal),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    equipmentUsers: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    error: query.error
      ? getQueryErrorMessage(
          query.error,
          "Error al obtener los usuarios de equipos",
        )
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de los integrantes de una cuadrilla
export function useEquipmentUsersByEquipmentId(
  equipmentId: number | undefined,
  params: PaginationParams = { page: 1, limit: 10 },
  enabled = true,
) {
  const query = useQuery<ApiResponse<EquipmentUser[]>>({
    queryKey: equipmentUserKeys.byEquipment(equipmentId ?? 0, params),
    queryFn: ({ signal }) =>
      equipmentUserService.getAllUsersByEquipmentId(
        equipmentId as number,
        params,
        signal,
      ),
    enabled: Boolean(equipmentId) && enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    equipmentUsers: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener los usuarios del equipo")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de usuarios de equipos
export function useEquipmentUserMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: equipmentUserKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateEquipmentUserDto) =>
      equipmentUserService.createEquipmentUser(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: ({ teamId, userId }: { teamId: number; userId: number }) =>
      equipmentUserService.deleteEquipmentUser(teamId, userId),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateList();
    },
  });

  const isMutating = createMutation.isPending || deleteMutation.isPending;

  const mutationError = createMutation.error || deleteMutation.error;

  return {
    loading: isMutating,
    error: mutationError
      ? getQueryErrorMessage(
          mutationError,
          "Error al guardar el usuario de equipo",
        )
      : null,
    createEquipmentUser: createMutation.mutateAsync,
    deleteEquipmentUser: (teamId: number, userId: number) =>
      deleteMutation.mutateAsync({ teamId, userId }),
  };
}
