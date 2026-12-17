import { UsersRound } from "lucide-react"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { Pagination } from "@/components/ui/Pagination"
import type { Equipment } from "@/shared/types"
import { TeamCard } from "./TeamCard"

type TeamsGridProps = {
  teams: Equipment[]
  loading?: boolean
  /** Mensaje de error de la petición; tiene prioridad sobre el estado vacío. */
  error?: string | null
  /** Vuelve a solicitar la lista al servidor. */
  onRetry?: () => void
  isFiltered: boolean
  onClearFilters: () => void
  onView?: (team: Equipment) => void
  onEdit?: (team: Equipment) => void
  onDelete?: (team: Equipment) => void
  pagination: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    firstItem: number
    lastItem: number
    total: number
  }
}

export function TeamsGrid({
  teams,
  loading = false,
  error,
  onRetry,
  isFiltered,
  onClearFilters,
  onView,
  onEdit,
  onDelete,
  pagination,
}: TeamsGridProps) {
  if (loading) {
    return (
      <div
        className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
        aria-hidden="true"
      >
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-merlin border border-merlin-line
            bg-merlin-surface/60"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <ErrorState
        title="No pudimos cargar las cuadrillas"
        description={error}
        onRetry={onRetry}
      />
    )
  }

  if (teams.length === 0) {
    return (
      <EmptyState
        icon={<UsersRound className="size-12" strokeWidth={1.5} />}
        title="No encontramos cuadrillas"
        description="Prueba con otro nombre o limpia la búsqueda."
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
              Limpiar búsqueda
            </button>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {teams.map((team) => (
          <TeamCard
            key={team.id}
            team={team}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={pagination.onPageChange}
        label="Paginación de cuadrillas"
        summary={`Mostrando ${pagination.firstItem}–${pagination.lastItem} de ${pagination.total} cuadrillas`}
      />
    </div>
  )
}
