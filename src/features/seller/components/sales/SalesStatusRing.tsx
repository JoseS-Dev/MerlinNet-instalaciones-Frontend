import { cn } from "@/shared/lib/cn"

type SalesStatusRingProps = {
  /** Ventas en estado Activo. */
  active: number
  /** Ventas en estado Oportunidad. */
  opportunity: number
  /** Ventas en estado Anulado. */
  annulled: number
  className?: string
}

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Anillo de estado de las ventas: un arco verde por las activas, uno dorado por
 * las que siguen en oportunidad y uno rojo por las anuladas. El total va al
 * centro, como en un medidor de disponibilidad del servicio.
 */
export function SalesStatusRing({
  active,
  opportunity,
  annulled,
  className,
}: SalesStatusRingProps) {
  const total = active + opportunity + annulled

  const activeLength = total > 0 ? (active / total) * CIRCUMFERENCE : 0
  const opportunityLength =
    total > 0 ? (opportunity / total) * CIRCUMFERENCE : 0
  const annulledLength = total > 0 ? (annulled / total) * CIRCUMFERENCE : 0

  return (
    <div className={cn("flex flex-col items-center justify-center gap-5", className)}>
      <div className="relative grid place-items-center justify-center">
        <svg
          viewBox="0 0 120 120"
          className="size-44 md:size-86 -rotate-90"
          role="img"
          aria-label={`${active} activas, ${opportunity} en oportunidad y ${annulled} anuladas`}
        >
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            strokeWidth="13"
            className="stroke-merlin-surface-alt"
          />
          {activeLength > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray={`${activeLength} ${CIRCUMFERENCE - activeLength}`}
              className="stroke-merlin-success"
            />
          )}
          {opportunityLength > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray={`${opportunityLength} ${CIRCUMFERENCE - opportunityLength}`}
              strokeDashoffset={-activeLength}
              className="stroke-merlin-gold"
            />
          )}
          {annulledLength > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray={`${annulledLength} ${CIRCUMFERENCE - annulledLength}`}
              strokeDashoffset={-(activeLength + opportunityLength)}
              className="stroke-merlin-danger"
            />
          )}
        </svg>

        <div className="pointer-events-none absolute flex flex-col items-center">
          <span className="font-display text-4xl font-semibold text-merlin-ink">
            {total}
          </span>
          <span className="text-xs uppercase tracking-eyebrow text-merlin-faint">
            Ventas
          </span>
        </div>
      </div>

      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-6">
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-merlin-success"
          />
          <span className="text-md text-merlin-muted">Activas</span>
          <span className="font-mono text-sm font-semibold tabular-nums text-merlin-ink">
            {active}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-merlin-gold"
          />
          <span className="text-md text-merlin-muted">Oportunidades</span>
          <span className="font-mono text-sm font-semibold tabular-nums text-merlin-ink">
            {opportunity}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-merlin-danger"
          />
          <span className="text-md text-merlin-muted">Anuladas</span>
          <span className="font-mono text-sm font-semibold tabular-nums text-merlin-ink">
            {annulled}
          </span>
        </li>
      </ul>
    </div>
  )
}
