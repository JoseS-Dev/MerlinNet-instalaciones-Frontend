import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialInstallationService } from "@/features/admin/api/materials/material-installation/material-installation.api";
import { getQueryErrorMessage } from "@/shared/lib/query";
import type {
  CreateMaterialInstallationDto,
  UpdateMaterialInstallationDto,
  PaginationParams,
  MaterialInstallation,
  ApiResponse,
} from "@/shared/types";

const materialInstallationService = new MaterialInstallationService();

export const materialInstallationKeys = {
  all: ["material-installations"] as const,
  list: (installationId: number, params: PaginationParams) =>
    [...materialInstallationKeys.all, "list", installationId, params] as const,
};

// Hook de lectura de los materiales usados en una instalación
export function useMaterialInstallationsList(
  installationId: number | undefined,
  params: PaginationParams = { page: 1, limit: 10 },
  enabled = true,
) {
  const query = useQuery<ApiResponse<MaterialInstallation[]>>({
    queryKey: materialInstallationKeys.list(installationId ?? 0, params),
    queryFn: ({ signal }) =>
      materialInstallationService.getAllMaterialInstallations(
        installationId as number,
        params,
        signal,
      ),
    enabled: Boolean(installationId) && enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    materialInstallations: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    error: query.error
      ? getQueryErrorMessage(
          query.error,
          "Error al obtener las instalaciones de materiales",
        )
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de materiales usados en instalaciones
export function useMaterialInstallationMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: materialInstallationKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateMaterialInstallationDto) =>
      materialInstallationService.createMaterialInstallation(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateMaterialInstallationDto;
    }) => materialInstallationService.updateMaterialInstallation(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      materialInstallationService.deleteMaterialInstallation(id),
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
      ? getQueryErrorMessage(
          mutationError,
          "Error al guardar la instalación de material",
        )
      : null,
    createMaterialInstallation: createMutation.mutateAsync,
    updateMaterialInstallation: (
      id: number,
      data: UpdateMaterialInstallationDto,
    ) => updateMutation.mutateAsync({ id, data }),
    deleteMaterialInstallation: deleteMutation.mutateAsync,
  };
}
