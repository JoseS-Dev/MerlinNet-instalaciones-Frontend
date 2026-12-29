import { useQuery } from "@tanstack/react-query";
import { MetricService } from "@/features/admin/api/metrics/metric.api";
import { getQueryErrorMessage } from "@/shared/lib/query";
import type {
  PaginationParams,
  MetricResponseAdmin,
  MetricResponseTechnical,
  ApiResponse,
  MetricResponseSeller
} from "@/shared/types";

const metricService = new MetricService();

export const metricKeys = {
  all: ["metrics"] as const,
  admin: (params: PaginationParams) =>
    [...metricKeys.all, "admin", params] as const,
  technical: (teamId: number, params: PaginationParams) =>
    [...metricKeys.all, "technical", teamId, params] as const,
};

// Hook de lectura de las métricas del panel administrador
export function useMetricsAdmin(params: PaginationParams = {}) {
  const query = useQuery<ApiResponse<MetricResponseAdmin>>({
    queryKey: metricKeys.admin(params),
    queryFn: () => metricService.getAllMetricsAdmin(params),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    metricsAdmin: query.data?.data ?? null,
    loading: query.isPending || query.isFetching,
    isPending: query.isPending,
    error: query.error
      ? getQueryErrorMessage(
          query.error,
          "Error al obtener las métricas de administrador",
        )
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de las métricas de una cuadrilla
export function useMetricsTechnical(
  teamId: number,
  params: PaginationParams = {},
  enabled = true,
) {
  const query = useQuery<ApiResponse<MetricResponseTechnical>>({
    queryKey: metricKeys.technical(teamId, params),
    queryFn: () => metricService.getAllMetricsTechnical(teamId, params),
    enabled: Boolean(teamId) && enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    metricsTechnical: query.data?.data ?? null,
    loading: query.isPending || query.isFetching,
    error: query.error
      ? getQueryErrorMessage(
          query.error,
          "Error al obtener las métricas del equipo",
        )
      : null,
    refetch: query.refetch,
  };
}

// Hook de lectura de las métricas de un vendedor
export function useMetricsSeller(
  sellerId: number,
  params: PaginationParams = {},
  enabled = true,
) {
  const query = useQuery<ApiResponse<MetricResponseSeller>>({
    queryKey: [...metricKeys.all, "seller", sellerId, params] as const,
    queryFn: () => metricService.getAllMetricsSeller(sellerId, params),
    enabled: Boolean(sellerId) && enabled,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  return {
    metricsSeller: query.data?.data ?? null,
    loading: query.isPending || query.isFetching,
    error: query.error
      ? getQueryErrorMessage(
          query.error,
          "Error al obtener las métricas del vendedor",
        )
      : null,
    refetch: query.refetch,
  };
}
