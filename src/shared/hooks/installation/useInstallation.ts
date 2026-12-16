import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { InstallationService } from "@/features/technical/api/installations/installation/installation.api";
import { getQueryErrorMessage } from "@/shared/lib/query";
import type {
  Installation,
  PaginationParams,
  ApiResponse,
} from "@/shared/types";
import type { InstallationStatus } from "@/shared/config/enum";

const installationService = new InstallationService();

export const installationKeys = {
  all: ["installations"] as const,
  list: (params: PaginationParams) =>
    [...installationKeys.all, "list", params] as const,
  byEquipment: (equipmentId: number, params: PaginationParams) =>
    [...installationKeys.all, "equipment", equipmentId, params] as const,
  detail: (id: number) => [...installationKeys.all, "detail", id] as const,
};

// Hook de lectura paginada de todas las instalaciones
export function useInstallationsList(
  params: PaginationParams = { page: 1, limit: 10 },
  enabled = true,
) {
  const query = useQuery<ApiResponse<Installation[]>>({
    queryKey: installationKeys.list(params),
    queryFn: ({ signal }) =>
      installationService.getAllInstallations(params, signal),
    enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    installations: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener las instalaciones")
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de las instalaciones de una cuadrilla
export function useInstallationsByEquipmentList(
  equipmentId: number | undefined,
  params: PaginationParams = { page: 1, limit: 10 },
  enabled = true,
) {
  const query = useQuery<ApiResponse<Installation[]>>({
    queryKey: installationKeys.byEquipment(equipmentId ?? 0, params),
    queryFn: ({ signal }) =>
      installationService.getAllInstallationsByEquipmentId(
        equipmentId as number,
        params,
        signal,
      ),
    enabled: Boolean(equipmentId) && enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    installations: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(
          query.error,
          "Error al obtener las instalaciones por ID de equipo",
        )
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de una instalación por su ID
export function useInstallationDetail(id: number, enabled = true) {
  const query = useQuery<ApiResponse<Installation>>({
    queryKey: installationKeys.detail(id),
    queryFn: ({ signal }) => installationService.getInstallationById(id, signal),
    enabled: Boolean(id) && enabled,
    staleTime: 30_000,
  });

  return {
    installation: query.data?.data ?? null,
    loading: Boolean(id) && (query.isPending || query.isFetching),
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener la instalación")
      : null,
    refetch: query.refetch,
  };
}

// Consulta puntual de una instalación desde un manejador de eventos
export function useInstallationDetailFetcher() {
  const queryClient = useQueryClient();

  return useCallback(
    async (id: number): Promise<{ success: boolean; data: Installation | null }> => {
      try {
        const response: ApiResponse<Installation> = await queryClient.fetchQuery({
          queryKey: installationKeys.detail(id),
          queryFn: ({ signal }) => installationService.getInstallationById(id, signal),
          staleTime: 30_000,
        });

        return {
          success: Boolean(response.success),
          data: response.data ?? null,
        };
      } catch {
        return { success: false, data: null };
      }
    },
    [queryClient],
  );
}

// Hook de mutaciones de instalaciones
export function useInstallationMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: installationKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      installationService.createInstallation(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      installationService.updateInstallation(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: InstallationStatus }) =>
      installationService.updateInstallationStatus(id, status),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => installationService.deleteInstallation(id),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    updateStatusMutation.isPending ||
    deleteMutation.isPending;

  const mutationError =
    createMutation.error ||
    updateMutation.error ||
    updateStatusMutation.error ||
    deleteMutation.error;

  return {
    loading: isMutating,
    error: mutationError
      ? getQueryErrorMessage(mutationError, "Error al guardar la instalación")
      : null,
    createInstallation: createMutation.mutateAsync,
    updateInstallation: (id: number, data: FormData) =>
      updateMutation.mutateAsync({ id, data }),
    updateInstallationStatus: (id: number, status: InstallationStatus) =>
      updateStatusMutation.mutateAsync({ id, status }),
    deleteInstallation: deleteMutation.mutateAsync,
  };
}
