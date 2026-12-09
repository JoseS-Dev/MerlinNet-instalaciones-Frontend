import { Pencil, Trash2, Wifi } from "lucide-react"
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

// Carta de un plan de suscripción del catálogo
export function SubscriptionCard({
  subscription,
  onEdit,
  onDelete,
}: SubscriptionCardProps) {
  return (
    <article
      className="flex flex-col gap-5 rounded-merlin border border-merlin-line
      bg-merlin-surface p-4 shadow-merlin-sm transition-colors duration-200
      hover:border-merlin-accent/40"
    >
      <header className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-merlin
          bg-merlin-accent-soft text-merlin-accent"
        >
          <Wifi className="h-5 w-5" strokeWidth={1.75} />
        </span>

        <Badge variant="accent" dot dotClassName="bg-merlin-accent">
          {getBillingCycleLabel(subscription.durationInDays)}
        </Badge>
      </header>

      <div className="flex flex-col gap-2">
        {subscription.typeSubscription && (
          <span className="text-eyebrow uppercase tracking-eyebrow text-merlin-accent">
            {SEGMENT_LABELS[subscription.typeSubscription]}
          </span>
        )}

        <h3
          className="line-clamp-2 font-display text-base font-semibold leading-snug
          text-merlin-ink sm:text-lg"
        >
          {subscription.name}
        </h3>

        <p className="line-clamp-2 text-sm leading-relaxed text-merlin-muted">
          {subscription.description?.trim() || "Sin descripción"}
        </p>
      </div>

      <div className="mt-auto flex items-baseline gap-1.5">
        <span className="text-price font-display font-semibold text-merlin-ink">
          {formatPrice(subscription.price)}
        </span>

        <span className="text-sm text-merlin-faint">
          {formatBillingPeriod(subscription.durationInDays)}
        </span>
      </div>

      <footer
        className="flex items-center justify-end gap-1 border-t border-merlin-line
        pt-4"
      >
        <IconButton
          label={`Editar suscripción ${subscription.name}`}
          size="sm"
          onClick={() => onEdit?.(subscription)}
        >
          <Pencil aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        </IconButton>

        <IconButton
          label={`Eliminar suscripción ${subscription.name}`}
          size="sm"
          variant="danger"
          disabled={!onDelete}
          onClick={() => onDelete?.(subscription.id)}
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        </IconButton>
      </footer>
    </article>
  )
}
