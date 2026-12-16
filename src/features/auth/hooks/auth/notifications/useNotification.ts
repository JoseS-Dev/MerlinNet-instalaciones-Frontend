import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { NotificationService } from "@/features/auth/api/auth/notifications/notification.api";
import { getQueryErrorMessage, mutationSucceeded } from "@/shared/lib/query";
import type {
  CreateNotificationDto,
  UpdateNotificationDto,
  Notification,
  PaginationParams,
  ApiResponse,
} from "@/shared/types";

const notificationService = new NotificationService();

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (userId: number | undefined, params: PaginationParams) =>
    [...notificationKeys.all, "list", userId, params] as const,
};

// Hook de lectura de las notificaciones de un usuario (solo si hay sesión)
export function useNotificationsList(
  userId: number | undefined,
  params: PaginationParams = { page: 1, limit: 10 },
) {
  const queryClient = useQueryClient();

  const query = useQuery<ApiResponse<Notification[]>>({
    queryKey: notificationKeys.list(userId, params),
    queryFn: ({ signal }) =>
      notificationService.getAllNotifications(userId as number, params, signal),
    enabled: Boolean(userId),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  // Permite reflejar en la caché una notificación nueva (socket) o local
  const setNotifications = useCallback(
    (updater: Notification[] | ((prev: Notification[]) => Notification[])) => {
      queryClient.setQueryData<ApiResponse<Notification[]>>(
        notificationKeys.list(userId, params),
        (prev) => {
          if (!prev) return prev;
          const current = prev.data ?? [];
          const next =
            typeof updater === "function" ? updater(current) : updater;
          return { ...prev, data: next };
        },
      );
    },
    [queryClient, userId, params],
  );

  return {
    notifications: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: Boolean(userId) && (query.isPending || query.isFetching),
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener las notificaciones")
      : null,
    refetch: query.refetch,
    setNotifications,
  };
}

// Hook de mutaciones de notificaciones
export function useNotificationMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: notificationKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateNotificationDto) =>
      notificationService.createNotification(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateNotificationDto }) =>
      notificationService.updateNotification(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const markAllMutation = useMutation({
    mutationFn: (userId: number) =>
      notificationService.markAllNotificationsAsRead(userId),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => notificationService.deleteNotification(id),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateList();
    },
  });

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    markAllMutation.isPending ||
    deleteMutation.isPending;

  const mutationError =
    createMutation.error ||
    updateMutation.error ||
    markAllMutation.error ||
    deleteMutation.error;

  return {
    loading: isMutating,
    error: mutationError
      ? getQueryErrorMessage(mutationError, "Error al guardar la notificación")
      : null,
    createNotification: createMutation.mutateAsync,
    updateNotification: (id: number, data: UpdateNotificationDto) =>
      updateMutation.mutateAsync({ id, data }),
    markAllNotificationsAsRead: markAllMutation.mutateAsync,
    deleteNotification: deleteMutation.mutateAsync,
  };
}
