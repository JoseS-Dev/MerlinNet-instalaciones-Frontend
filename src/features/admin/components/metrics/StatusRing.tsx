import { cn } from "@/shared/lib/cn"

type StatusRingProps = {
  installed: number
  inProgress: number
  className?: string
}

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Anillo de estado de las instalaciones: un arco verde por las ya instaladas y
 * uno dorado por las que siguen en proceso. El total va al centro, como en un
 * medidor de disponibilidad del servicio.
 */
export function StatusRing({ installed, inProgress, className }: StatusRingProps) {
  const total = installed + inProgress
  const installedRatio = total > 0 ? installed / total : 0

  // El arco instalado arranca arriba y crece en sentido horario
  const installedLength = CIRCUMFERENCE * installedRatio
  const inProgressLength = CIRCUMFERENCE - installedLength

  return (
    <div className={cn("flex flex-col items-center gap-5", className)}>
      <div className="relative grid place-items-center">
        <svg
          viewBox="0 0 120 120"
          className="size-44 -rotate-90"
          role="img"
          aria-label={`${installed} instaladas y ${inProgress} en proceso de instalación`}
        >
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            strokeWidth="13"
            className="stroke-merlin-surface-alt"
          />
          {installedLength > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray={`${installedLength} ${CIRCUMFERENCE - installedLength}`}
              className="stroke-merlin-success"
            />
          )}
          {inProgressLength > 0 && (
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray={`${inProgressLength} ${CIRCUMFERENCE - inProgressLength}`}
              strokeDashoffset={-installedLength}
              className="stroke-merlin-gold"
            />
          )}
        </svg>

        <div className="pointer-events-none absolute flex flex-col items-center">
          <span className="font-display text-4xl font-semibold text-merlin-ink">
            {total}
          </span>
          <span className="text-xs uppercase tracking-eyebrow text-merlin-faint">
            Instalaciones
          </span>
        </div>
      </div>

      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-merlin-success"
          />
          <span className="text-md text-merlin-muted">Instaladas</span>
          <span className="font-mono text-md font-semibold tabular-nums text-merlin-ink">
            {installed}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-merlin-gold"
          />
          <span className="text-md text-merlin-muted">En proceso</span>
          <span className="font-mono text-md font-semibold tabular-nums text-merlin-ink">
            {inProgress}
          </span>
        </li>
      </ul>
    </div>
  )
}
