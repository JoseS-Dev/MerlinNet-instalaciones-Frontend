import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AddressService } from "@/features/technical/api/installations/address/address.api";
import { getQueryErrorMessage } from "@/shared/lib/query";
import type {
  CreateAddressDto,
  UpdateAddressDto,
  PaginationParams,
  Address,
  ApiResponse,
} from "@/shared/types";

const addressService = new AddressService();

export const addressKeys = {
  all: ["addresses"] as const,
  list: (params: PaginationParams) =>
    [...addressKeys.all, "list", params] as const,
  detail: (id: number) => [...addressKeys.all, "detail", id] as const,
};

// Hook de lectura paginada de direcciones
export function useAddressesList(
  params: PaginationParams = { page: 1, limit: 10 },
) {
  const query = useQuery<ApiResponse<Address[]>>({
    queryKey: addressKeys.list(params),
    queryFn: ({ signal }) => addressService.getAllAddresses(params, signal),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    addresses: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener las direcciones")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de direcciones
export function useAddressMutations() {
  const queryClient = useQueryClient();

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: addressKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateAddressDto) => addressService.createAddress(data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAddressDto }) =>
      addressService.updateAddress(id, data),
    onSuccess: (res) => {
      if (res.success) invalidateList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => addressService.deleteAddress(id),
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
      ? getQueryErrorMessage(mutationError, "Error al guardar la dirección")
      : null,
    createAddress: createMutation.mutateAsync,
    updateAddress: (id: number, data: UpdateAddressDto) =>
      updateMutation.mutateAsync({ id, data }),
    deleteAddress: deleteMutation.mutateAsync,
  };
}
