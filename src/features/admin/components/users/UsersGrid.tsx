import { Users } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { Pagination } from "@/components/ui/Pagination"
import { UserCard } from "./UserCard"
import type { User } from "@/shared/types"

type UsersGridProps = {
  users: User[]
  isFiltered: boolean
  onClearFilters: () => void
  loading?: boolean
  /** Mensaje de error de la petición; tiene prioridad sobre el estado vacío. */
  error?: string | null
  /** Vuelve a solicitar la lista al servidor. */
  onRetry?: () => void
  pagination: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    firstItem: number
    lastItem: number
    total: number
  }
}

// Cantidad de esqueletos: coincide con los registros por página
const SKELETON_ITEMS = [0, 1, 2, 3, 4, 5, 6, 7]

export function UsersGrid({
  users,
  isFiltered,
  onClearFilters,
  loading = false,
  error,
  onRetry,
  pagination,
}: UsersGridProps) {
  if (loading) {
    return (
      <div
        className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
        aria-hidden="true"
      >
        {SKELETON_ITEMS.map((item) => (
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
        title="No pudimos cargar los usuarios"
        description={error}
        onRetry={onRetry}
      />
    )
  }

  if (users.length === 0) {
    return (
      <EmptyState
        icon={<Users className="size-12" strokeWidth={1.5} />}
        title="No encontramos usuarios"
        description="Prueba con otro rol o limpia el filtro para ver todos los registros."
        action={
          isFiltered ? (
            <Button
              variant="secondary"
              onClick={onClearFilters}
              className="rounded-pill"
            >
              Limpiar filtros
            </Button>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {users.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
      </div>

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={pagination.onPageChange}
        label="Paginación de usuarios"
        summary={`Mostrando ${pagination.firstItem}–${pagination.lastItem} de ${pagination.total} usuarios`}
      />
    </div>
  )
}
