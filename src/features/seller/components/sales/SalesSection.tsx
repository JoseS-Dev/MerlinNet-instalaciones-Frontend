import type { ReactNode } from "react"
import { ErrorState } from "@/components/ui/ErrorState"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { SALE_STATUS_OPTIONS } from "@/shared/config/common"
import type { SaleStatus } from "@/shared/config/enum"
import type { Sale } from "@/shared/types"
import type { SaleListSource } from "@/features/seller/hooks/sale/useSaleList"
import { SalesGrid } from "./SalesGrid"

type SalesSectionProps = {
  title: string
  subtitle?: string
  /** Estado y acciones del listado (ver `useSaleList`). */
  source: SaleListSource
  onView?: (sale: Sale) => void
  onEdit?: (sale: Sale) => void
  onAdvanceStatus?: (sale: Sale) => void
  /** Elimina la venta. Solo lo usa el administrador. */
  onDelete?: (sale: Sale) => void
  /** Muestra el vendedor que registró cada venta. */
  showSeller?: boolean
  searchPlaceholder?: string
  searchLabel?: string
  /** Controles extra antes del buscador. */
  headerExtra?: ReactNode
  /** Botón u otro control al final de la cabecera. */
  actions?: ReactNode
  /** Sustituye la grilla cuando no hay datos que mostrar. */
  emptyContent?: ReactNode
  /** Fuerza el esqueleto de carga. */
  loading?: boolean
  ariaLabel?: string
}

export function SalesSection({
  title,
  subtitle,
  source,
  onView,
  onEdit,
  onAdvanceStatus,
  onDelete,
  showSeller = false,
  searchPlaceholder = "Buscar por plan o dirección…",
  searchLabel = "Buscar ventas",
  headerExtra,
  actions,
  emptyContent,
  loading,
  ariaLabel = "Listado de ventas",
}: SalesSectionProps) {
  const isLoading = loading ?? source.isListLoading

  return (
    <section aria-label={ariaLabel} aria-busy={isLoading}>
      <HeaderView title={title} subtitle={subtitle}>
        <ToolbarView
          extra={headerExtra}
          query={source.query}
          onQueryChange={source.setQuery}
          searchPlaceholder={searchPlaceholder}
          searchLabel={searchLabel}
          filter={{
            value: source.statusFilter,
            onChange: (value) => source.setStatus(value as SaleStatus | ""),
            options: SALE_STATUS_OPTIONS,
            ariaLabel: "Filtrar por estado de la venta",
            placeholder: "Todos los estados",
          }}
          actions={actions}
        />
      </HeaderView>

      <div className="pt-6">
        {isLoading ? (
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
        ) : source.error ? (
          <ErrorState
            title="No pudimos cargar las ventas"
            description={source.error}
            onRetry={source.reload}
          />
        ) : emptyContent ? (
          emptyContent
        ) : (
          <SalesGrid
            sales={source.sales}
            isFiltered={source.isFiltered}
            onClearFilters={source.clearFilters}
            onView={onView}
            onEdit={onEdit}
            onAdvanceStatus={onAdvanceStatus ?? source.handleAdvanceStatus}
            onDelete={onDelete}
            showSeller={showSeller}
            pagination={source.pagination}
          />
        )}
      </div>
    </section>
  )
}
