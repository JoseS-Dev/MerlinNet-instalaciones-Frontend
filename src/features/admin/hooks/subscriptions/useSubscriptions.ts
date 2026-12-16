import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SubscriptionService } from "@/features/admin/api/subscriptions/subscription.api";
import { getQueryErrorMessage, mutationSucceeded } from "@/shared/lib/query";
import type {
  CreateSubscriptionDto,
  UpdateSubscriptionDto,
  PaginationParams,
  Subscription,
  ApiResponse,
} from "@/shared/types";

const subscriptionService = new SubscriptionService();

export const subscriptionKeys = {
  all: ["subscriptions"] as const,
  list: (params: PaginationParams) =>
    [...subscriptionKeys.all, "list", params] as const,
  detail: (id: number) => [...subscriptionKeys.all, "detail", id] as const,
};

// Hook de lectura paginada de suscripciones
export function useSubscriptionsList(
  params: PaginationParams = { page: 1, limit: 10 },
) {
  const query = useQuery<ApiResponse<Subscription[]>>({
    queryKey: subscriptionKeys.list(params),
    queryFn: ({ signal }) => subscriptionService.getAllSubscriptions(params, signal),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    subscriptions: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener las suscripciones")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de suscripciones
export function useSubscriptionMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: subscriptionKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateSubscriptionDto) =>
      subscriptionService.createSubscription(data),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateSubscriptionDto }) =>
      subscriptionService.updateSubscription(id, data),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => subscriptionService.deleteSubscription(id),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateList();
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
      ? getQueryErrorMessage(mutationError, "Error al guardar la suscripción")
      : null,
    createSubscription: createMutation.mutateAsync,
    updateSubscription: (id: number, data: UpdateSubscriptionDto) =>
      updateMutation.mutateAsync({ id, data }),
    deleteSubscription: deleteMutation.mutateAsync,
  };
}
