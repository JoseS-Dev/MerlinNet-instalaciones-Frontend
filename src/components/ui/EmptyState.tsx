import type { ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

export type EmptyStateProps = {
  /** Icono ilustrativo dentro del recuadro. */
  icon?: ReactNode
  title: string
  description?: string
  /** Acción principal (botón o enlace). */
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col min-h-300 items-center justify-center gap-4 rounded-merlin border border-dashed",
        "border-merlin-line bg-merlin-surface/60 px-6 py-14 text-center",
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="grid size-38 place-items-center rounded-merlin border
          border-merlin-line bg-merlin-surface text-merlin-accent"
        >
          {icon}
        </span>
      )}

      <div className="flex flex-col gap-1">
        <p className="font-display text-2xl font-semibold text-merlin-ink">
          {title}
        </p>

        {description && (
          <p className="text-lg leading-relaxed text-merlin-muted">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  )
}
