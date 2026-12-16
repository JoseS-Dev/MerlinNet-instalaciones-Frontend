import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { InvitationService } from "@/features/auth/api/auth/invitations/invitation.api";
import { getQueryErrorMessage } from "@/shared/lib/query";
import type {
  CreateInvitation,
  UpdateInvitation,
  InvitationPaginationParams,
  Invitation,
  ApiResponse,
} from "@/shared/types";
import type { InvitationStatus } from "@/shared/config/enum";

const invitationService = new InvitationService();

export const invitationKeys = {
  all: ["invitations"] as const,
  list: (params: InvitationPaginationParams) =>
    [...invitationKeys.all, "list", params] as const,
  detail: (id: number) => [...invitationKeys.all, "detail", id] as const,
};

// Hook de lectura paginada (con caché, deduplicación y cancelación)
export function useInvitationsList(
  params: InvitationPaginationParams = { page: 1, limit: 10 },
) {
  const query = useQuery<ApiResponse<Invitation[]>>({
    queryKey: invitationKeys.list(params),
    queryFn: ({ signal }) => invitationService.getAllInvitations(params, signal),
    // Mantiene los datos anteriores visibles mientras cambia de página/filtro
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    invitations: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener las invitaciones")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones (invalida caché automáticamente al crear/editar/eliminar)
export function useInvitationMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: invitationKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateInvitation) =>
      invitationService.createInvitation(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateInvitation }) =>
      invitationService.updateInvitation(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const changeStatusMutation = useMutation({
    mutationFn: ({ id, newStatus }: { id: number; newStatus: InvitationStatus }) =>
      invitationService.changeInvitationStatus(id, newStatus),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => invitationService.deleteInvitation(id),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  // Validación bajo demanda (no necesita mutar el listado)
  const validateMutation = useMutation({
    mutationFn: (code: string) => invitationService.validateInvitation(code),
  });

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    changeStatusMutation.isPending ||
    deleteMutation.isPending;

  const mutationError =
    createMutation.error ||
    updateMutation.error ||
    changeStatusMutation.error ||
    deleteMutation.error ||
    validateMutation.error;

  return {
    loading: isMutating,
    error: mutationError
      ? getQueryErrorMessage(mutationError, "Error al guardar la invitación")
      : null,
    createInvitation: createMutation.mutateAsync,
    updateInvitation: (id: number, data: UpdateInvitation) =>
      updateMutation.mutateAsync({ id, data }),
    changeInvitationStatus: (id: number, newStatus: InvitationStatus) =>
      changeStatusMutation.mutateAsync({ id, newStatus }),
    deleteInvitation: deleteMutation.mutateAsync,
    validateInvitation: validateMutation.mutateAsync,
  };
}
