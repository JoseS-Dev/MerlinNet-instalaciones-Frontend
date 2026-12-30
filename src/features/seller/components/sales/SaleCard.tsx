import {
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  MapPin,
  Pencil,
  ShoppingCart,
  StepForward,
  Trash2,
  UserRound,
} from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { IconButton } from "@/components/ui/IconButton"
import {
  getNextSaleStatus,
  SALE_STATUS_BAR,
  SALE_STATUS_DOT,
  SALE_STATUS_LABELS,
  SALE_STATUS_VARIANTS,
} from "@/shared/config/common"
import { formatCalendarDate, formatPrice } from "@/shared/lib/function"
import { cn } from "@/shared/lib/cn"
import type { Sale } from "@/shared/types"

type SaleCardProps = {
  sale: Sale
  /** Abre el modal con la información detallada de la venta. */
  onView?: (sale: Sale) => void
  /** Abre el asistente de actualización de la venta. */
  onEdit?: (sale: Sale) => void
  /** Avanza la venta al siguiente estado del ciclo de vida. */
  onAdvanceStatus?: (sale: Sale) => void
  /** Elimina la venta. Solo lo usa el administrador. */
  onDelete?: (sale: Sale) => void
  /** Muestra el vendedor que registró la venta (vista general del administrador). */
  showSeller?: boolean
}

/**
 * Carta de venta con cabecera degradada, insignia de estado, resumen en
 * fichas (plan, dirección, fecha y vendedor) y acceso a los detalles.
 */
export function SaleCard({
  sale,
  onView,
  onEdit,
  onAdvanceStatus,
  onDelete,
  showSeller = false,
}: SaleCardProps) {
  const plan = sale.subscriptionPlan
  const planName = plan?.name?.trim() || "Sin plan"
  const planDetail = plan
    ? `${formatPrice(plan.price)} · ${plan.durationInDays} días`
    : "Sin información del plan"
  const address = sale.address?.addressComplete?.trim() || "Sin dirección"
  const saleDate = formatCalendarDate(sale.dateOfSale)
  const clientName = sale.client?.nameClient?.trim() || "Cliente sin datos"
  const sellerName = sale.seller
    ? `${sale.seller.firstName ?? ""} ${sale.seller.lastName ?? ""}`.trim()
    : ""
  const status = sale.status
  const nextStatus = getNextSaleStatus(status)
  const hasFooterActions = Boolean(onAdvanceStatus || onEdit || onDelete)

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-merlin border
      border-merlin-line bg-merlin-surface shadow-merlin-sm transition-all
      duration-300 hover:-translate-y-1 hover:border-merlin-accent/40
      hover:shadow-merlin-lg"
    >
      {/* Franja de acento según el estado de la venta */}
      <span
        aria-hidden="true"
        className={cn("absolute inset-x-0 top-0 z-10 h-1", SALE_STATUS_BAR[status])}
      />

      <header
        className="relative overflow-hidden bg-linear-to-br from-merlin-accent
        via-merlin-accent-2 to-merlin-ink px-5 pt-6 pb-6"
      >
        {/* Textura decorativa de la cabecera */}
        <ShoppingCart
          aria-hidden="true"
          className="absolute -right-4 -bottom-8 size-40 text-merlin-surface/15
          transition-transform duration-500 group-hover:scale-110"
          strokeWidth={1.1}
        />

        <div className="relative flex items-start justify-between gap-3">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-merlin
            bg-merlin-surface/20 text-merlin-surface ring-1 ring-merlin-surface/30
            backdrop-blur-sm transition-colors duration-300
            group-hover:bg-merlin-surface/30"
          >
            <ShoppingCart className="size-5" strokeWidth={1.75} />
          </span>

          <Badge
            variant={SALE_STATUS_VARIANTS[status]}
            dot
            dotClassName={SALE_STATUS_DOT[status]}
            className="border-transparent bg-merlin-surface/95 shadow-merlin-sm"
          >
            {SALE_STATUS_LABELS[status]}
          </Badge>
        </div>

        <div className="relative mt-4 flex flex-col gap-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-eyebrow
            text-merlin-surface/75"
          >
            Venta
          </span>

          <h3
            className="line-clamp-2 font-display text-xl font-semibold leading-snug
            text-merlin-surface"
          >
            {clientName}
          </h3>

          <p className="truncate text-sm text-merlin-surface/80">
            {address}
          </p>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <dl className="grid gap-4">
          <div
            className="flex items-center gap-3 rounded-merlin border border-merlin-line
            bg-merlin-bg px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <CreditCard className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Plan de suscripción
              </dt>
              <dd
                className="truncate text-sm font-semibold text-merlin-ink"
                title={planName}
              >
                {planName}
              </dd>
              <dd className="truncate text-xs text-merlin-muted">{planDetail}</dd>
            </div>
          </div>

          <div
            className="flex items-center gap-3 rounded-merlin border border-merlin-line
            bg-merlin-bg px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <CalendarDays className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Fecha de venta
              </dt>
              <dd className="truncate text-sm font-semibold text-merlin-ink">
                {saleDate}
              </dd>
            </div>
          </div>

          {showSeller && (
            <div
              className="flex items-center gap-3 rounded-merlin border border-merlin-line
              bg-merlin-bg px-3 py-2.5"
            >
              <span
                aria-hidden="true"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <UserRound className="size-4" strokeWidth={1.75} />
              </span>

              <div className="flex min-w-0 flex-col">
                <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                  Vendedor
                </dt>
                <dd
                  className="truncate text-sm font-semibold text-merlin-ink"
                  title={sellerName || "Sin vendedor"}
                >
                  {sellerName || "Sin vendedor"}
                </dd>
              </div>
            </div>
          )}
        </dl>

        <footer
          className={cn(
            "mt-auto flex items-center gap-2 pt-1",
            hasFooterActions ? "justify-between" : "justify-end",
          )}
        >
          {hasFooterActions && (
            <div className="flex items-center gap-1">
              {onAdvanceStatus && (
                <IconButton
                  label={
                    nextStatus
                      ? `Avanzar estado de la venta de ${clientName} a ${SALE_STATUS_LABELS[nextStatus]}`
                      : `La venta de ${clientName} ya está en su estado final`
                  }
                  size="sm"
                  onClick={() => onAdvanceStatus(sale)}
                  disabled={!nextStatus}
                >
                  <StepForward
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.75}
                  />
                </IconButton>
              )}

              {onEdit && (
                <IconButton
                  label={`Editar la venta de ${clientName}`}
                  size="sm"
                  onClick={() => onEdit(sale)}
                >
                  <Pencil
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.75}
                  />
                </IconButton>
              )}

              {onDelete && (
                <IconButton
                  label={`Eliminar la venta de ${clientName}`}
                  size="sm"
                  variant="danger"
                  onClick={() => onDelete(sale)}
                >
                  <Trash2
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.75}
                  />
                </IconButton>
              )}
            </div>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => onView?.(sale)}
            disabled={!onView}
            endIcon={
              <ArrowUpRight
                aria-hidden="true"
                className="size-4"
                strokeWidth={1.75}
              />
            }
          >
            Ver detalles
          </Button>
        </footer>
      </div>
    </article>
  )
}
