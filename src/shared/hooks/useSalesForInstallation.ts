import { useCallback, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { SaleService } from "@/features/seller/api/sales/sale/sale.api"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { getQueryErrorMessage } from "@/shared/lib/query"
import type { ApiResponse, Sale } from "@/shared/types"

const saleService = new SaleService()

export const salesForInstallationKeys = {
  all: ["sales-for-installation"] as const,
  list: (params: { page: number; limit: number; search?: string }) =>
    [...salesForInstallationKeys.all, "list", params] as const,
}

export type UseSalesForInstallationOptions = {
  /** Cantidad de ventas que trae el listado. */
  limit?: number
  /** Permite posponer la carga. */
  enabled?: boolean
}

/**
 * Listado de ventas que se pueden asociar a una instalación.
 *
 * El backend lo habilita al administrador y al técnico: cada venta llega con
 * su cliente y su dirección, que son los datos que se rellenan en los pasos
 * 1 y 2 del asistente de instalaciones.
 */
export function useSalesForInstallation({
  limit = 10,
  enabled = true,
}: UseSalesForInstallationOptions = {}) {
  const [query, setQueryState] = useState("")
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)

  const params = {
    page,
    limit,
    search: debouncedQuery.trim() || undefined,
  }

  const salesQuery = useQuery<ApiResponse<Sale[]>>({
    queryKey: salesForInstallationKeys.list(params),
    queryFn: ({ signal }) =>
      saleService.getSalesForInstallation(params, signal),
    enabled,
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  })

  const setQuery = useCallback((value: string) => {
    setQueryState(value)
    setPage(1)
  }, [])

  const reload = useCallback(() => {
    void salesQuery.refetch()
  }, [salesQuery])

  return {
    sales: salesQuery.data?.data ?? [],
    total: salesQuery.data?.meta?.total ?? 0,
    totalPages: salesQuery.data?.meta?.totalPages ?? 0,
    page,
    setPage,
    query,
    setQuery,
    loading: salesQuery.isPending || salesQuery.isFetching,
    isPending: salesQuery.isPending,
    error: salesQuery.error
      ? getQueryErrorMessage(salesQuery.error, "Error al obtener las ventas")
      : null,
    reload,
  }
}
