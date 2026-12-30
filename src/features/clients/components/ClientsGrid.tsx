import { UserRound } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { Pagination } from "@/components/ui/Pagination"
import type { Client } from "@/shared/types"
import { ClientCard } from "./ClientCard"

type ClientsGridProps = {
  clients: Client[]
  loading?: boolean
  /** Mensaje de error de la petición; tiene prioridad sobre el estado vacío. */
  error?: string | null
  /** Vuelve a solicitar la lista al servidor. */
  onRetry?: () => void
  isFiltered: boolean
  onClearFilters: () => void
  onView?: (client: Client) => void
  /** Abre el modal para editar los datos del cliente. */
  onEdit?: (client: Client) => void
  /** Solo el administrador puede eliminar clientes. */
  onDelete?: (client: Client) => void
  pagination: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    firstItem: number
    lastItem: number
    total: number
  }
}

const SKELETON_ITEMS = [0, 1, 2, 3, 4, 5]

export function ClientsGrid({
  clients,
  loading = false,
  error,
  onRetry,
  isFiltered,
  onClearFilters,
  onView,
  onEdit,
  onDelete,
  pagination,
}: ClientsGridProps) {
  if (loading) {
    return (
      <div
        className="grid gap-4 xl:grid-cols-3 xl:gap-5"
        aria-hidden="true"
      >
        {SKELETON_ITEMS.map((item) => (
          <div
            key={item}
            className="h-64 animate-pulse rounded-merlin border border-merlin-line
            bg-merlin-surface/60"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <ErrorState
        title="No pudimos cargar los clientes"
        description={error}
        onRetry={onRetry}
      />
    )
  }

  if (clients.length === 0) {
    return (
      <EmptyState
        icon={<UserRound className="size-12" strokeWidth={1.5} />}
        title="No encontramos clientes"
        description="Los clientes se crean a partir de las ventas. Prueba con otra búsqueda si no lo encuentras."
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
      <div className="grid gap-4 xl:grid-cols-3 xl:gap-5">
        {clients.map((client) => (
          <ClientCard
            key={client.id}
            client={client}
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
        label="Paginación de clientes"
        summary={`Mostrando ${pagination.firstItem}–${pagination.lastItem} de ${pagination.total} clientes`}
      />
    </div>
  )
}
