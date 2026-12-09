import { Wifi } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { Pagination } from "@/components/ui/Pagination"
import { SubscriptionCard } from "./SubscriptionCard"
import type { Subscription } from "@/shared/types"

type SubscriptionsGridProps = {
  subscriptions: Subscription[]
  loading?: boolean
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
            className="h-56 animate-pulse rounded-merlin border border-merlin-line
            bg-merlin-surface/60"
          />
        ))}
      </div>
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
