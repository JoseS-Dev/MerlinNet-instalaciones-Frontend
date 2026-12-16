import type { ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

type HeaderViewProps = {
  title: string
  subtitle?: ReactNode
  /** Controles a la derecha (normalmente un `ToolbarView`). */
  children?: ReactNode
  className?: string
}

/** Cabecera reutilizable de las vistas: título, subtítulo y acciones. */
export function HeaderView({
  title,
  subtitle,
  children,
  className,
}: HeaderViewProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-6 border-b border-merlin-line pb-6",
        "xl:flex-row xl:items-end xl:justify-between xl:gap-10",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-2 lg:items-start">
        <h1 className="text-center font-display text-2xl font-semibold text-merlin-ink md:text-3xl lg:text-left">
          {title}
        </h1>

        {subtitle && (
          <p className="text-center text-sm text-merlin-muted lg:text-left">
            {subtitle}
          </p>
        )}
      </div>

      {children}
    </header>
  )
}
