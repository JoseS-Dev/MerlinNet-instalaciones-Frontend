import type { ReactNode } from "react"
import { RotateCw, ServerCrash } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { cn } from "@/shared/lib/cn"

export type ErrorStateProps = {
  /** Icono ilustrativo dentro del recuadro. */
  icon?: ReactNode
  title?: string
  description?: string
  /** Acción para volver a solicitar los datos al servidor. */
  onRetry?: () => void
  retryLabel?: string
  /** Muestra el botón de reintento en estado de carga. */
  isRetrying?: boolean
  /** Acción principal personalizada (reemplaza al botón de reintento). */
  action?: ReactNode
  className?: string
}

/**
 * Estado de error para vistas que consumen datos del servidor.
 *
 * Se usa cuando la petición falla, para distinguirlo de una lista vacía.
 */
export function ErrorState({
  icon,
  title = "No pudimos cargar la información",
  description = "Ocurrió un problema al conectar con el servidor. Inténtalo de nuevo.",
  onRetry,
  retryLabel = "Reintentar",
  isRetrying = false,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col min-h-300 items-center justify-center gap-4 rounded-merlin border border-dashed",
        "border-merlin-danger/40 bg-merlin-surface/60 px-6 py-14 text-center",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-38 place-items-center rounded-merlin border
        border-merlin-danger/30 bg-merlin-surface text-merlin-danger"
      >
        {icon ?? <ServerCrash className="size-12" strokeWidth={1.5} />}
      </span>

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

      {action ??
        (onRetry && (
          <Button
            variant="secondary"
            onClick={onRetry}
            isLoading={isRetrying}
            loadingLabel="Reintentando…"
            startIcon={<RotateCw aria-hidden="true" className="size-4" strokeWidth={1.75} />}
          >
            {retryLabel}
          </Button>
        ))}
    </div>
  )
}
