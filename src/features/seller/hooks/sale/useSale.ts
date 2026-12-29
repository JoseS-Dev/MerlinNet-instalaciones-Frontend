import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SaleService } from "@/features/seller/api/sales/sale/sale.api";
import { metricKeys } from "@/shared/hooks/useMetric";
import { getQueryErrorMessage, mutationSucceeded } from "@/shared/lib/query";
import type {
  Sale,
  ApiResponse,
  SalePaginationParams,
} from "@/shared/types";
import type { SaleStatus } from "@/shared/config/enum";

const saleService = new SaleService();

export const saleKeys = {
  all: ["sales"] as const,
  list: (params: SalePaginationParams) =>
    [...saleKeys.all, "list", params] as const,
  bySeller: (sellerId: number, params: SalePaginationParams) =>
    [...saleKeys.all, "seller", sellerId, params] as const,
  detail: (id: number) => [...saleKeys.all, "detail", id] as const,
};

// Hook de lectura paginada de todas las ventas (solo Administrador)
export function useSalesList(
  params: SalePaginationParams = { page: 1, limit: 10 },
  enabled = true,
) {
  const query = useQuery<ApiResponse<Sale[]>>({
    queryKey: saleKeys.list(params),
    queryFn: ({ signal }) => saleService.getAllSales(params, signal),
    enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    sales: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener las ventas")
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura paginada de las ventas de un vendedor
export function useSalesBySellerList(
  sellerId: number | undefined,
  params: SalePaginationParams = { page: 1, limit: 10 },
  enabled = true,
) {
  const query = useQuery<ApiResponse<Sale[]>>({
    queryKey: saleKeys.bySeller(sellerId ?? 0, params),
    queryFn: ({ signal }) =>
      saleService.getAllSalesBySellerId(
        sellerId as number,
        params,
        signal,
      ),
    enabled: Boolean(sellerId) && enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    sales: query.data?.data ?? [],
    totalPages: query.data?.meta?.totalPages ?? 0,
    total: query.data?.meta?.total ?? 0,
    loading: Boolean(sellerId) && enabled && (query.isPending || query.isFetching),
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(
          query.error,
          "Error al obtener las ventas del vendedor",
        )
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de una venta por su ID
export function useSaleDetail(id: number | undefined, enabled = true) {
  const query = useQuery<ApiResponse<Sale>>({
    queryKey: saleKeys.detail(id ?? 0),
    queryFn: ({ signal }) => saleService.getSaleById(id as number, signal),
    enabled: Boolean(id) && enabled,
    staleTime: 30_000,
  });

  return {
    sale: query.data?.data ?? null,
    loading: Boolean(id) && enabled && (query.isPending || query.isFetching),
    error: query.error
      ? getQueryErrorMessage(query.error, "Error al obtener la venta")
      : null,
    refetch: query.refetch,
  };
}

// Hook de mutaciones de ventas
export function useSaleMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: saleKeys.all });
    void queryClient.invalidateQueries({ queryKey: metricKeys.all });
  };

  const createMutation = useMutation({
    mutationFn: (data: FormData) => saleService.createSale(data),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateAll();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      saleService.updateSale(id, data),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateAll();
    },
  });

  const changeStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: SaleStatus }) =>
      saleService.changeSaleStatus(id, status),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateAll();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => saleService.deleteSale(id),
    onSuccess: (res) => {
      if (mutationSucceeded(res)) invalidateAll();
    },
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
    deleteMutation.error;

  return {
    loading: isMutating,
    error: mutationError
      ? getQueryErrorMessage(mutationError, "Error al guardar la venta")
      : null,
    createSale: createMutation.mutateAsync,
    updateSale: (id: number, data: FormData) =>
      updateMutation.mutateAsync({ id, data }),
    changeSaleStatus: (id: number, status: SaleStatus) =>
      changeStatusMutation.mutateAsync({ id, status }),
    deleteSale: deleteMutation.mutateAsync,
  };
}
