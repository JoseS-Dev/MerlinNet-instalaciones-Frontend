import { useCallback, useEffect, useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { SweetAlert } from "@/shared/ui/SweetAlert";
import {
  getNextSaleStatus,
  SALE_STATUS_LABELS,
} from "@/shared/config/common";
import { useSaleMutations, useSalesBySellerList } from "./useSale";
import type { SaleStatus } from "@/shared/config/enum";
import type { Sale } from "@/shared/types";

// Ventas por página: 6, suficiente para 2 o 3 columnas visibles en escritorio
export const SALES_LIST_LIMIT = 6;

export type UseSaleListOptions = {
  /** Identificador del vendedor cuyas ventas se listan. */
  sellerId?: number;
  limit?: number;
  /** Permite posponer la carga mientras no se conoce el vendedor. */
  enabled?: boolean;
};

/**
 * Estado y acciones del listado paginado de ventas de un vendedor.
 *
 * Centraliza búsqueda, filtro de estado y paginación. La carga y la
 * invalidación de la caché las resuelve TanStack Query.
 */
export function useSaleList({
  sellerId,
  limit = SALES_LIST_LIMIT,
  enabled = true,
}: UseSaleListOptions = {}) {
  const [query, setQueryState] = useState("");
  const [statusFilter, setStatusFilterState] = useState<SaleStatus | "">("");
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query);

  // Parámetros que-travel al backend (búsqueda y estado)
  const params = {
    page,
    limit,
    search: debouncedQuery.trim() || undefined,
    status: statusFilter || undefined,
  };

  const source = useSalesBySellerList(sellerId, params, enabled);
  const { changeSaleStatus } = useSaleMutations();

  // Si el backend devuelve menos páginas de las que había, retrocedo
  useEffect(() => {
    if (source.totalPages > 0 && page > source.totalPages) {
      setPage(source.totalPages);
    }
  }, [page, source.totalPages]);

  const safeTotalPages = Math.max(1, source.totalPages);
  const currentPage = Math.min(page, safeTotalPages);
  const firstItem = source.total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const lastItem = Math.min(currentPage * limit, source.total);
  const isFiltered = query.trim() !== "" || statusFilter !== "";
  const isListLoading = enabled && Boolean(sellerId) ? source.isPending : false;
  const error = enabled && sellerId ? source.error : null;

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
    setPage(1);
  }, []);

  const setStatus = useCallback((value: SaleStatus | "") => {
    setStatusFilterState(value);
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setQueryState("");
    setStatusFilterState("");
    setPage(1);
  }, []);

  const reload = useCallback(() => {
    void source.refetch();
  }, [source]);

  const handleAdvanceStatus = useCallback(
    async (sale: Sale) => {
      const nextStatus = getNextSaleStatus(sale.status);
      if (!nextStatus) return;

      const confirmation = await SweetAlert.confirm(
        "Avanzar estado de la venta",
        `¿Deseas cambiar el estado de la venta de "${sale.client?.nameClient ?? "cliente"}" de ${SALE_STATUS_LABELS[sale.status]} a ${SALE_STATUS_LABELS[nextStatus]}?`,
        {
          confirmButtonText: "Avanzar",
          cancelButtonText: "Cancelar",
          icon: "question",
        },
      );

      if (!confirmation.isConfirmed) return;

      const response = await changeSaleStatus(sale.id, nextStatus);

      if (!response.success) {
        await SweetAlert.error(
          "No se pudo actualizar el estado",
          "Inténtalo de nuevo en unos segundos.",
        );
        return;
      }

      await SweetAlert.success(
        "Estado actualizado",
        `La venta pasó a ${SALE_STATUS_LABELS[nextStatus]}.`,
      );
    },
    [changeSaleStatus],
  );

  return {
    sales: source.sales,
    total: source.total,
    totalPages: source.totalPages,
    query,
    statusFilter,
    setQuery,
    setStatus,
    setPage,
    clearFilters,
    reload,
    handleAdvanceStatus,
    isListLoading,
    isFiltered,
    error,
    pagination: {
      currentPage,
      totalPages: safeTotalPages,
      onPageChange: setPage,
      firstItem,
      lastItem,
      total: source.total,
    },
  };
}

export type SaleListSource = ReturnType<typeof useSaleList>;
