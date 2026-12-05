import type { ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

export type FieldProps = {
  /** Texto visible de la etiqueta. Si se omite, no se renderiza etiqueta. */
  label?: ReactNode
  /** `id` del control que describe la etiqueta. */
  htmlFor?: string
  /** Mensaje de error; oculta la ayuda y marca el control como inválido. */
  error?: string
  /** Texto de ayuda bajo el control. */
  hint?: ReactNode
  required?: boolean
  /** Clases extra de la etiqueta; permiten otro estilo de label por vista. */
  labelClassName?: string
  className?: string
  children: ReactNode
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required = false,
  labelClassName,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className={cn("text-sm text-merlin-muted", labelClassName)}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-merlin-danger">
              *
            </span>
          )}
        </label>
      )}

      {children}

      {error ? (
        <p role="alert" className="text-xs text-merlin-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-merlin-faint">{hint}</p>
      )}
    </div>
  )
}