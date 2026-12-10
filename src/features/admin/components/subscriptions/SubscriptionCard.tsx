import { CalendarClock, Pencil, Trash2, Wifi } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { IconButton } from "@/components/ui/IconButton"
import {
  formatBillingPeriod,
  formatPrice,
  getBillingCycleLabel,
} from "@/shared/lib/function"
import type { Subscription } from "@/shared/types"

interface SubscriptionCardProps {
  subscription: Subscription
  onEdit?: (subscription: Subscription) => void
  onDelete?: (id: number) => void
}

const SEGMENT_LABELS = {
  Residencial: "Residencial",
  Empresarial: "Empresarial",
}

/**
 * Carta de un plan de suscripción: precio destacado en la cabecera,
 * segmento, ciclo de facturación y acciones de edición y eliminación.
 */
export function SubscriptionCard({
  subscription,
  onEdit,
  onDelete,
}: SubscriptionCardProps) {
  const segmentLabel = subscription.typeSubscription
    ? SEGMENT_LABELS[subscription.typeSubscription]
    : null

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-merlin border
      border-merlin-line bg-merlin-surface shadow-merlin-sm transition-all
      duration-300 hover:-translate-y-1 hover:border-merlin-accent/40
      hover:shadow-merlin-lg"
    >
      {/* Franja de acento superior */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10 h-1 bg-linear-to-r
        from-merlin-accent via-merlin-accent-2 to-merlin-gold-bright"
      />

      <header
        className="relative overflow-hidden bg-linear-to-br from-merlin-accent
        via-merlin-accent-2 to-merlin-ink px-5 pt-6 pb-8"
      >
        {/* Textura decorativa de la cabecera */}
        <Wifi
          aria-hidden="true"
          className="absolute -right-4 -bottom-8 size-40 text-merlin-surface/15
          transition-transform duration-500 group-hover:scale-110"
          strokeWidth={1.1}
        />

        <div className="relative flex items-start justify-between gap-3">
          <span
            aria-hidden="true"
            className="grid size-12 shrink-0 place-items-center rounded-merlin
            bg-merlin-surface/20 text-merlin-surface ring-1 ring-merlin-surface/30
            backdrop-blur-sm transition-colors duration-300
            group-hover:bg-merlin-surface/30"
          >
            <Wifi className="size-5" strokeWidth={1.75} />
          </span>

          <Badge
            variant="accent"
            dot
            dotClassName="bg-merlin-accent"
            className="border-transparent bg-merlin-surface/95 shadow-merlin-sm"
          >
            {getBillingCycleLabel(subscription.durationInDays)}
          </Badge>
        </div>

        <div className="relative mt-4 flex flex-col gap-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-eyebrow
            text-merlin-surface/75"
          >
            {segmentLabel ?? "Plan"}
          </span>

          <h3
            className="line-clamp-2 font-display text-xl font-semibold leading-snug
            text-merlin-surface"
            title={subscription.name}
          >
            {subscription.name}
          </h3>

          <p className="text-sm text-merlin-surface/80">
            {formatBillingPeriod(subscription.durationInDays)}
          </p>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* Precio destacado */}
        <div
          className="flex items-baseline gap-1.5 rounded-merlin border
          border-merlin-line bg-merlin-bg px-4 py-3"
        >
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 self-center place-items-center
            rounded-merlin bg-merlin-accent-soft text-merlin-accent"
          >
            <Wifi className="size-4" strokeWidth={1.75} />
          </span>

          <span className="font-display text-2xl font-semibold text-merlin-ink">
            {formatPrice(subscription.price)}
          </span>

          <span className="text-sm text-merlin-faint">
            {formatBillingPeriod(subscription.durationInDays)}
          </span>
        </div>

        <p className="line-clamp-3 text-sm leading-relaxed text-merlin-muted">
          {subscription.description?.trim() || "Sin descripción"}
        </p>

        <dl className="grid gap-2.5">
          <div
            className="flex items-center gap-3 rounded-merlin border border-merlin-line
            bg-merlin-bg px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <CalendarClock className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Ciclo de facturación
              </dt>
              <dd className="truncate text-sm font-semibold text-merlin-ink">
                {getBillingCycleLabel(subscription.durationInDays)}
              </dd>
            </div>
          </div>
        </dl>

        <footer className="mt-auto flex items-center justify-end gap-1 pt-1">
          <IconButton
            label={`Editar suscripción ${subscription.name}`}
            size="sm"
            onClick={() => onEdit?.(subscription)}
          >
            <Pencil aria-hidden="true" className="size-4" strokeWidth={1.75} />
          </IconButton>

          <IconButton
            label={`Eliminar suscripción ${subscription.name}`}
            size="sm"
            variant="danger"
            disabled={!onDelete}
            onClick={() => onDelete?.(subscription.id)}
          >
            <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
          </IconButton>
        </footer>
      </div>
    </article>
  )
}
