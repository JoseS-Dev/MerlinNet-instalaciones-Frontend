import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { UserService } from "@/features/auth/api/auth/users/user.api";
import { getQueryErrorMessage, mutationSucceeded } from "@/shared/lib/query";
import type {
  CreateUserBaseDto,
  CreateUserAdminDto,
  UpdateUserDto,
  PaginationParams,
  User,
  ApiResponse,
} from "@/shared/types";

const userService = new UserService();

export const userKeys = {
  all: ["users"] as const,
  list: (params: PaginationParams) => [...userKeys.all, "list", params] as const,
  detail: (id: number) => [...userKeys.all, "detail", id] as const,
};

// Hook de lectura paginada de usuarios
export function useUsersList(params: PaginationParams = { page: 1, limit: 10 }) {
  const query = useQuery<ApiResponse<User[]>>({
    queryKey: userKeys.list(params),
    queryFn: ({ signal }) => userService.getAllUsers(params, signal),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    users: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener los usuarios activos")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de usuarios
export function useUserMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: userKeys.all });

  const createBaseMutation = useMutation({
    mutationFn: (data: CreateUserBaseDto) => userService.createBaseUser(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const createAdminMutation = useMutation({
    mutationFn: (data: CreateUserAdminDto) => userService.createAdminUser(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserDto }) =>
      userService.updateUser(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userService.deleteUser(id),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateList();
    },
  });

  const isMutating =
    createBaseMutation.isPending ||
    createAdminMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const mutationError =
    createBaseMutation.error ||
    createAdminMutation.error ||
    updateMutation.error ||
    deleteMutation.error;

  return {
    loading: isMutating,
    error: mutationError
      ? getQueryErrorMessage(mutationError, "Error al guardar el usuario")
      : null,
    createBaseUser: createBaseMutation.mutateAsync,
    createAdminUser: createAdminMutation.mutateAsync,
    updateUser: (id: number, data: UpdateUserDto) =>
      updateMutation.mutateAsync({ id, data }),
    deleteUser: deleteMutation.mutateAsync,
  };
}
