import { Link } from "react-router-dom"
import { CalendarDays, ChevronRight, ShoppingCart } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import {
  SALE_STATUS_DOT,
  SALE_STATUS_LABELS,
  SALE_STATUS_VARIANTS,
} from "@/shared/config/common"
import { formatCalendarDate } from "@/shared/lib/function"
import type { Sale } from "@/shared/types"

type RecentSalesProps = {
  sales: Sale[]
  /** Abre el detalle de la venta seleccionada. */
  onView?: (sale: Sale) => void
  /** Cantidad máxima de ventas mostradas. */
  limit?: number
}

/** Últimas ventas registradas por el vendedor. */
export function RecentSales({ sales, onView, limit = 5 }: RecentSalesProps) {
  const recentSales = sales.slice(0, limit)

  if (recentSales.length === 0) {
    return (
      <div className="flex flex-col gap-5 rounded-merlin border border-merlin-line bg-merlin-surface p-5 shadow-merlin-sm md:p-6">
        <h3 className="font-display text-lg font-semibold text-merlin-ink">
          Últimas ventas
        </h3>
        <p className="py-6 text-center text-sm text-merlin-faint">
          Todavía no hay ventas registradas en este periodo.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 rounded-merlin border border-merlin-line bg-merlin-surface p-5 shadow-merlin-sm md:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-display text-lg font-semibold text-merlin-ink">
          Últimas ventas
        </h3>

        <Link
          to="/seller/ventas"
          className="inline-flex items-center gap-1 rounded-pill border border-merlin-line
          bg-merlin-bg px-3 py-1 text-sm font-medium text-merlin-ink transition-colors
          duration-200 hover:border-merlin-accent hover:text-merlin-accent
          focus-visible:outline-2 focus-visible:outline-offset-2
          focus-visible:outline-merlin-accent"
        >
          Ver todas
          <ChevronRight aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
        </Link>
      </header>

      <ul className="flex flex-col gap-4 divide-y divide-merlin-line">
        {recentSales.map((sale) => (
          <li key={sale.id} className="p-4">
            <button
              type="button"
              onClick={() => onView?.(sale)}
              disabled={!onView}
              className="group flex w-full flex-col gap-2 py-3 text-left transition-colors
              duration-200 first:pt-0 last:pb-0 hover:text-merlin-accent focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-merlin-accent
              disabled:cursor-default sm:flex-row sm:items-center sm:gap-3"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <ShoppingCart className="size-4" strokeWidth={1.75} />
              </span>

              <span className="flex min-w-0 flex-col gap-1 sm:flex-1 sm:flex-row sm:items-center sm:gap-3">
                <span className="flex min-w-0 flex-col sm:flex-1">
                  <span className="truncate font-medium text-merlin-ink transition-colors duration-200 group-hover:text-merlin-accent">
                    {sale.client?.nameClient ?? "Cliente sin datos"}
                  </span>
                  <span className="truncate text-sm text-merlin-muted">
                    {sale.subscriptionPlan?.name ?? "Sin plan"}
                  </span>
                </span>

                <span className="flex flex-col items-start gap-1 sm:shrink-0 sm:flex-row sm:items-center sm:gap-3">
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-merlin-faint">
                    <CalendarDays className="size-3.5" strokeWidth={1.75} />
                    {formatCalendarDate(sale.dateOfSale)}
                  </span>

                  <Badge
                    variant={SALE_STATUS_VARIANTS[sale.status]}
                    size="sm"
                    dot
                    dotClassName={SALE_STATUS_DOT[sale.status]}
                  >
                    {SALE_STATUS_LABELS[sale.status]}
                  </Badge>
                </span>
              </span>

              <ChevronRight
                aria-hidden="true"
                className="hidden size-4 shrink-0 text-merlin-faint transition-transform
                duration-200 group-hover:translate-x-0.5 sm:block"
                strokeWidth={1.75}
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
