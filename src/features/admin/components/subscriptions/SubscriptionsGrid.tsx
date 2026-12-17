import { Wifi } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { Pagination } from "@/components/ui/Pagination"
import { SubscriptionCard } from "./SubscriptionCard"
import type { Subscription } from "@/shared/types"

type SubscriptionsGridProps = {
  subscriptions: Subscription[]
  loading?: boolean
  /** Mensaje de error de la petición; tiene prioridad sobre el estado vacío. */
  error?: string | null
  /** Vuelve a solicitar la lista al servidor. */
  onRetry?: () => void
  isFiltered: boolean
  onClearFilters: () => void
  onEdit?: (subscription: Subscription) => void
  onDelete?: (id: number) => void
  pagination: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    firstItem: number
    lastItem: number
    total: number
  }
}

export function SubscriptionsGrid({
  subscriptions,
  loading = false,
  error,
  onRetry,
  isFiltered,
  onClearFilters,
  onEdit,
  onDelete,
  pagination,
}: SubscriptionsGridProps) {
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
        title="No pudimos cargar los planes"
        description={error}
        onRetry={onRetry}
      />
    )
  }

  if (subscriptions.length === 0) {
    return (
      <EmptyState
        icon={<Wifi className="size-12" strokeWidth={1.5} />}
        title="No encontramos planes"
        description="Prueba con otro nombre o limpia la búsqueda."
        action={
          isFiltered ? (
            <Button
              variant="secondary"
              onClick={onClearFilters}
              className="rounded-pill"
            >
              Limpiar búsqueda
            </Button>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {subscriptions.map((subscription) => (
          <SubscriptionCard
            key={subscription.id}
            subscription={subscription}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={pagination.onPageChange}
        label="Paginación de suscripciones"
        summary={`Mostrando ${pagination.firstItem}–${pagination.lastItem} de ${pagination.total} suscripciones`}
      />
    </div>
  )
}
