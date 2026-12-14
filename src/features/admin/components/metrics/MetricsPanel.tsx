import type { ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

type MetricsPanelProps = {
  title: string
  /** Texto corto que aclara el alcance del panel. */
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

/** Contenedor común de los paneles del dashboard. */
export function MetricsPanel({
  title,
  description,
  action,
  children,
  className,
}: MetricsPanelProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-5 rounded-merlin border border-merlin-line",
        "bg-merlin-surface p-5 shadow-merlin-sm md:p-6",
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-display text-lg font-semibold text-merlin-ink">
            {title}
          </h3>
          {description && (
            <p className="text-md text-merlin-muted">{description}</p>
          )}
        </div>

        {action}
      </header>

      {children}
    </section>
  )
}
