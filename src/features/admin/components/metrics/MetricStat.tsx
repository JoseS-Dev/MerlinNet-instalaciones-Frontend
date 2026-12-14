import type { LucideIcon } from "lucide-react"
import { cn } from "@/shared/lib/cn"

type MetricStatProps = {
  label: string
  value: number
  icon: LucideIcon
  /** Texto de apoyo bajo la cifra, por ejemplo "en 3 cuadrillas". */
  hint?: string
  /** Porcentaje de avance (0-100) que se muestra como barra de relleno. */
  progress?: number
  className?: string
}

/**
 * Tarjeta de indicador: cabecera en tinta con la cifra en monoespaciada y,
 * debajo, una barra de avance que relate la cifra con el total del periodo.
 */
export function MetricStat({
  label,
  value,
  icon: Icon,
  hint,
  progress,
  className,
}: MetricStatProps) {
  const safeProgress = Math.min(100, Math.max(0, progress ?? 0))

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-merlin border border-merlin-line",
        "bg-merlin-surface shadow-merlin-sm transition-shadow duration-300",
        "hover:shadow-merlin",
        className,
      )}
    >
      <header className="relative overflow-hidden bg-linear-to-br from-merlin-accent via-merlin-accent-2 h-48 to-merlin-ink p-6">
        <Icon
          aria-hidden="true"
          className="absolute -right-3 -bottom-5 size-32 text-merlin-surface/12"
          strokeWidth={1.1}
        />

        <div className="relative flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-merlin-surface/85">{label}</p>
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-merlin
            bg-merlin-surface/20 text-merlin-surface ring-1 ring-merlin-surface/30"
          >
            <Icon className="size-4" strokeWidth={1.75} />
          </span>
        </div>

        <p className="relative mt-3 font-mono text-4xl font-semibold tabular-nums text-merlin-surface">
          {value.toLocaleString("es-VE")}
        </p>
      </header>

      {progress !== undefined && (
        <div className="flex flex-col gap-2 px-5 pt-4">
          <div className="h-1.5 overflow-hidden rounded-pill bg-merlin-surface-alt">
            <div
              className="h-full rounded-pill bg-merlin-accent transition-[width] duration-500"
              style={{ width: `${Math.max(safeProgress, 2)}%` }}
            />
          </div>
        </div>
      )}

      {hint && (
        <footer className="px-5 pt-3 pb-5 text-md text-merlin-muted">{hint}</footer>
      )}
    </article>
  )
}
