import { useCallback, useEffect, useState } from "react";
import {
  useInstallationMutations,
  useInstallationsByEquipmentList,
  useInstallationsList,
} from "@/shared/hooks/installation/useInstallation";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { SweetAlert } from "@/shared/ui/SweetAlert";
import {
  getNextInstallationStatus,
  INSTALLATION_STATUS_LABELS,
} from "@/shared/config/common";
import type { InstallationStatus } from "@/shared/config/enum";
import type { Installation } from "@/shared/types";

// Instalaciones por página: 6, suficiente para 2 o 3 columnas en escritorio
export const INSTALLATIONS_LIST_LIMIT = 6;

export type UseInstallationListOptions = {
  limit?: number;
  /** Si se indica, lista solo las instalaciones de esa cuadrilla. */
  equipmentId?: number;
  /** Permite posponer la carga mientras no hay cuadrilla seleccionada. */
  enabled?: boolean;
};

/**
 * Estado y acciones del listado paginado de instalaciones.
 *
 * Centraliza búsqueda, filtro de estado, paginación y las acciones de avanzar
 * estado y eliminar. La carga y la invalidación las resuelve TanStack Query.
 */
export function useInstallationList({
  limit = INSTALLATIONS_LIST_LIMIT,
  equipmentId,
  enabled = true,
}: UseInstallationListOptions = {}) {
  const [query, setQueryState] = useState("");
  const [statusFilter, setStatusFilterState] = useState<InstallationStatus | "">("");
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query);

  // Instalación cuyos detalles se están mostrando
  const [viewingInstallation, setViewingInstallation] =
    useState<Installation | null>(null);

  const params = {
    page,
    limit,
    search: debouncedQuery.trim() || undefined,
    status: statusFilter || undefined,
  };

  // Solo una de las dos consultas queda habilitada según haya cuadrilla
  const allQuery = useInstallationsList(
    params,
    enabled && equipmentId === undefined,
  );
  const teamQuery = useInstallationsByEquipmentList(
    equipmentId,
    params,
    enabled && equipmentId !== undefined,
  );
  const source = equipmentId !== undefined ? teamQuery : allQuery;

  const { installations, total, totalPages } = source;
  const { updateInstallationStatus, deleteInstallation } =
    useInstallationMutations();

  // Al cambiar de cuadrilla se vuelve a la primera página
  useEffect(() => {
    setPage(1);
  }, [equipmentId]);

  // Si el backend devuelve menos páginas de las que había, retrocedo
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const safeTotalPages = Math.max(1, totalPages);
  const currentPage = Math.min(page, safeTotalPages);
  const firstItem = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const lastItem = Math.min(currentPage * limit, total);
  const isFiltered = query.trim() !== "" || statusFilter !== "";
  const isListLoading = enabled ? source.isPending : false;
  const error = enabled ? source.error : null;

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
    setPage(1);
  }, []);

  const setStatus = useCallback((value: InstallationStatus | "") => {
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
    async (installation: Installation) => {
      const nextStatus = getNextInstallationStatus(installation.status);
      if (!nextStatus) return;

      const confirmation = await SweetAlert.confirm(
        "Avanzar estado de la instalación",
        `¿Deseas cambiar el estado de la instalación de "${installation.client?.nameClient ?? "cliente"}" de ${INSTALLATION_STATUS_LABELS[installation.status]} a ${INSTALLATION_STATUS_LABELS[nextStatus]}?`,
        {
          confirmButtonText: "Avanzar",
          cancelButtonText: "Cancelar",
          icon: "question",
        },
      );

      if (!confirmation.isConfirmed) return;

      const response = await updateInstallationStatus(
        installation.id,
        nextStatus,
      );

      if (!response.success) {
        await SweetAlert.error(
          "No se pudo actualizar el estado",
          "Inténtalo de nuevo en unos segundos.",
        );
        return;
      }

      await SweetAlert.success(
        "Estado actualizado",
        `La instalación pasó a ${INSTALLATION_STATUS_LABELS[nextStatus]}.`,
      );
    },
    [updateInstallationStatus],
  );

  const handleDelete = useCallback(
    async (installation: Installation) => {
      const confirmation = await SweetAlert.confirm(
        "Eliminar instalación",
        `¿Estás seguro de que deseas eliminar la instalación de "${installation.client?.nameClient ?? "cliente"}"? Esta acción no se puede deshacer.`,
      );

      if (!confirmation.isConfirmed) return;

      const response = await deleteInstallation(installation.id);

      if (!response.success) {
        await SweetAlert.error(
          "No se pudo eliminar la instalación",
          "Inténtalo de nuevo en unos segundos.",
        );
        return;
      }

      // Si era el único registro de la página, retrocedo para no quedar en una página vacía
      if (installations.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }

      await SweetAlert.success(
        "Instalación eliminada",
        "La instalación se eliminó correctamente.",
      );
    },
    [deleteInstallation, installations.length, page],
  );

  return {
    installations,
    total,
    totalPages,
    query,
    statusFilter,
    setQuery,
    setStatus,
    setPage,
    clearFilters,
    reload,
    isListLoading,
    isFiltered,
    error,
    pagination: {
      currentPage,
      totalPages: safeTotalPages,
      onPageChange: setPage,
      firstItem,
      lastItem,
      total,
    },
    viewingInstallation,
    setViewingInstallation,
    handleAdvanceStatus,
    handleDelete,
  };
}

export type InstallationListSource = ReturnType<typeof useInstallationList>;
