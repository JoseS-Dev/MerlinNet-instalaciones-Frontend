import type { ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

/** Etiqueta algo más grande que el estilo por defecto, para el formulario. */
export const FORM_LABEL_CLASS = "text-[15px] font-medium"

interface FormSectionProps {
  title: string
  description?: string
  className?: string
  children: ReactNode
}

/** Tarjeta con título, descripción y contenido usada por los pasos del asistente. */
export function FormSection({
  title,
  description,
  className,
  children,
}: FormSectionProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col gap-4 rounded-merlin border border-merlin-line",
        "bg-merlin-surface p-4 shadow-merlin-sm sm:p-5",
        className,
      )}
    >
      <header className="flex flex-col gap-1">
        <h3 className="font-display text-lg font-semibold text-merlin-ink">{title}</h3>
        {description && (
          <p className="text-sm leading-relaxed text-merlin-muted">{description}</p>
        )}
      </header>

      {children}
    </section>
  )
}
