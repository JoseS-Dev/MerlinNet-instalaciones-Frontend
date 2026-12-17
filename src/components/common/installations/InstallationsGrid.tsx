import { Wifi } from "lucide-react"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { Pagination } from "@/components/ui/Pagination"
import type { Installation } from "@/shared/types"
import { InstallationCard } from "./InstallationCard"

type InstallationsGridProps = {
  installations: Installation[]
  loading?: boolean
  /** Mensaje de error de la petición; tiene prioridad sobre el estado vacío. */
  error?: string | null
  /** Vuelve a solicitar la lista al servidor. */
  onRetry?: () => void
  isFiltered: boolean
  onClearFilters: () => void
  onView?: (installation: Installation) => void
  onEdit?: (installation: Installation) => void
  onAdvanceStatus?: (installation: Installation) => void
  onDelete?: (installation: Installation) => void
  /** Oculta editar y eliminar en vistas de solo lectura, como la del técnico. */
  canManage?: boolean
  pagination: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    firstItem: number
    lastItem: number
    total: number
  }
}

export function InstallationsGrid({
  installations,
  loading = false,
  error,
  onRetry,
  isFiltered,
  onClearFilters,
  onView,
  onEdit,
  onAdvanceStatus,
  onDelete,
  canManage = true,
  pagination,
}: InstallationsGridProps) {
  if (loading) {
    return (
      <div
        className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
        aria-hidden="true"
      >
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="h-56 animate-pulse rounded-merlin border border-merlin-line
            bg-merlin-surface/60"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <ErrorState
        title="No pudimos cargar las instalaciones"
        description={error}
        onRetry={onRetry}
      />
    )
  }

  if (installations.length === 0) {
    return (
      <EmptyState
        icon={<Wifi className="size-12" strokeWidth={1.5} />}
        title="No encontramos instalaciones"
        description="Prueba con otra búsqueda o cambia el estado seleccionado."
        action={
          isFiltered ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-pill border border-merlin-line bg-merlin-surface px-4 py-2
              text-sm font-medium text-merlin-ink transition-colors duration-200
              hover:border-merlin-accent hover:text-merlin-accent focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-merlin-accent"
            >
              Limpiar filtros
            </button>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {installations.map((installation) => (
          <InstallationCard
            key={installation.id}
            installation={installation}
            onView={onView}
            onEdit={onEdit}
            onAdvanceStatus={onAdvanceStatus}
            onDelete={onDelete}
            canManage={canManage}
          />
        ))}
      </div>

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={pagination.onPageChange}
        label="Paginación de instalaciones"
        summary={`Mostrando ${pagination.firstItem}–${pagination.lastItem} de ${pagination.total} instalaciones`}
      />
    </div>
  )
}
