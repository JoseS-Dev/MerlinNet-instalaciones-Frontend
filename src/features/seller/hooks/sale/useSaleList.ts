import { useCallback, useEffect, useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { SweetAlert } from "@/shared/ui/SweetAlert";
import {
  getNextSaleStatus,
  SALE_STATUS_LABELS,
} from "@/shared/config/common";
import { useSaleMutations, useSalesBySellerList, useSalesList } from "./useSale";
import type { SaleStatus } from "@/shared/config/enum";
import type { Sale } from "@/shared/types";

// Ventas por página: 6, suficiente para 2 o 3 columnas visibles en escritorio
export const SALES_LIST_LIMIT = 6;

export type UseSaleListOptions = {
  /** Identificador del vendedor cuyas ventas se listan (modo vendedor). */
  sellerId?: number;
  /** `seller`: ventas del vendedor; `admin`: todas las ventas del sistema. */
  mode?: "seller" | "admin";
  limit?: number;
  /** Permite posponer la carga mientras no se conoce el vendedor. */
  enabled?: boolean;
};

/**
 * Estado y acciones del listado paginado de ventas.
 *
 * En modo `seller` consulta las ventas de un vendedor; en modo `admin`
 * consulta todas las ventas registradas. Centraliza búsqueda, filtro de
 * estado, paginación, avance de estado y eliminación (administrador).
 */
export function useSaleList({
  sellerId,
  mode = "seller",
  limit = SALES_LIST_LIMIT,
  enabled = true,
}: UseSaleListOptions = {}) {
  const [query, setQueryState] = useState("");
  const [statusFilter, setStatusFilterState] = useState<SaleStatus | "">("");
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query);

  const isAdminView = mode === "admin";

  // Parámetros que viajan al backend (búsqueda y estado)
  const params = {
    page,
    limit,
    search: debouncedQuery.trim() || undefined,
    status: statusFilter || undefined,
  };

  // Solo se habilita la consulta del listado que corresponde al modo actual
  const adminSource = useSalesList(params, enabled && isAdminView);
  const sellerSource = useSalesBySellerList(
    sellerId,
    params,
    enabled && !isAdminView,
  );
  const source = isAdminView ? adminSource : sellerSource;

  const { changeSaleStatus, deleteSale } = useSaleMutations();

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
  const listEnabled = enabled && (isAdminView || Boolean(sellerId));
  const isListLoading = listEnabled ? source.isPending : false;
  const error = listEnabled ? source.error : null;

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

  const handleDelete = useCallback(
    async (sale: Sale) => {
      const clientName = sale.client?.nameClient?.trim() || "este cliente";

      const confirmation = await SweetAlert.confirm(
        "Eliminar venta",
        `¿Estás seguro de que deseas eliminar la venta de "${clientName}"? Esta acción no se puede deshacer.`,
      );

      if (!confirmation.isConfirmed) return;

      try {
        const response = await deleteSale(sale.id);

        if (!response.success) {
          await SweetAlert.error(
            "No se pudo eliminar la venta",
            "Inténtalo de nuevo en unos segundos.",
          );
          return;
        }
      } catch {
        await SweetAlert.error(
          "No se pudo eliminar la venta",
          "Inténtalo de nuevo en unos segundos.",
        );
        return;
      }

      // Si era el único registro de la página, retrocedo para no quedar en una página vacía
      if (source.sales.length === 1 && page > 1) {
        setPage((current) => Math.max(1, current - 1));
      }

      await SweetAlert.success(
        "Venta eliminada",
        "La venta se eliminó correctamente.",
      );
    },
    [deleteSale, page, source.sales.length],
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
    handleDelete,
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
