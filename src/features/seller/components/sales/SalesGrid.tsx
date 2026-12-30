import { ShoppingCart } from "lucide-react"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { Pagination } from "@/components/ui/Pagination"
import type { Sale } from "@/shared/types"
import { SaleCard } from "./SaleCard"

type SalesGridProps = {
  sales: Sale[]
  loading?: boolean
  /** Mensaje de error de la petición; tiene prioridad sobre el estado vacío. */
  error?: string | null
  /** Vuelve a solicitar la lista al servidor. */
  onRetry?: () => void
  isFiltered: boolean
  onClearFilters: () => void
  onView?: (sale: Sale) => void
  onEdit?: (sale: Sale) => void
  onAdvanceStatus?: (sale: Sale) => void
  /** Elimina la venta. Solo lo usa el administrador. */
  onDelete?: (sale: Sale) => void
  /** Muestra el vendedor que registró cada venta. */
  showSeller?: boolean
  pagination: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    firstItem: number
    lastItem: number
    total: number
  }
}

export function SalesGrid({
  sales,
  loading = false,
  error,
  onRetry,
  isFiltered,
  onClearFilters,
  onView,
  onEdit,
  onAdvanceStatus,
  onDelete,
  showSeller = false,
  pagination,
}: SalesGridProps) {
  if (loading) {
    return (
      <div
        className="grid gap-4 xl:grid-cols-3 xl:gap-5"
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
        title="No pudimos cargar las ventas"
        description={error}
        onRetry={onRetry}
      />
    )
  }

  if (sales.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart className="size-12" strokeWidth={1.5} />}
        title="No encontramos ventas"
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
      <div className="grid gap-4 xl:grid-cols-3 xl:gap-5">
        {sales.map((sale) => (
          <SaleCard
            key={sale.id}
            sale={sale}
            onView={onView}
            onEdit={onEdit}
            onAdvanceStatus={onAdvanceStatus}
            onDelete={onDelete}
            showSeller={showSeller}
          />
        ))}
      </div>

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={pagination.onPageChange}
        label="Paginación de ventas"
        summary={`Mostrando ${pagination.firstItem}–${pagination.lastItem} de ${pagination.total} ventas`}
      />
    </div>
  )
}
