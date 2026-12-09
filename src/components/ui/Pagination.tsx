import { ArrowLeft, ArrowRight } from "lucide-react"
import { cn } from "@/shared/lib/cn"
import { buildPageItems } from "@/shared/lib/function"

export type PaginationSize = "sm" | "md"

export type PaginationProps = {
  /** Página actual (base 1). */
  currentPage: number
  /** Cantidad total de páginas. */
  totalPages: number
  /** Callback con la página a la que se navega. */
  onPageChange: (page: number) => void
  /** Etiqueta accesible del `nav`, por ejemplo "Paginación de materiales". */
  label?: string
  /** Texto de resumen; si se pasa, se muestra junto al control. */
  summary?: string
  /** `sm` para paginaciones compactas. */
  size?: PaginationSize
  className?: string
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  label = "Paginación",
  summary,
  size = "md",
  className,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null
  }

  const isFirst = currentPage <= 1
  const isLast = currentPage >= totalPages
  const isCompact = size === "sm"

  const baseButton =
    "flex items-center justify-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merlin-accent"

  const arrowButton = cn(
    baseButton,
    "border border-merlin-line bg-merlin-surface hover:border-merlin-accent hover:text-merlin-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-merlin-line disabled:hover:text-merlin-ink",
    isCompact
      ? "size-8 rounded-full text-merlin-muted"
      : "size-10 rounded-merlin text-merlin-ink",
  )

  const arrowIconClassName = isCompact ? "size-3.5" : "size-4"

  const nav = (
    <nav
      aria-label={label}
      className={cn(
        isCompact
          ? "flex items-center gap-1"
          : "flex flex-wrap items-center justify-center gap-1.5",
        summary === undefined && className,
      )}
    >
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={isFirst}
        aria-label="Página anterior"
        className={arrowButton}
      >
        <ArrowLeft
          aria-hidden="true"
          className={arrowIconClassName}
          strokeWidth={1.75}
        />
      </button>

      {buildPageItems(currentPage, totalPages).map((item) =>
        item === "ellipsis" ? (
          <span
            key="ellipsis"
            aria-hidden="true"
            className={cn(
              "flex items-center justify-center text-merlin-faint",
              isCompact ? "px-0.5 text-xs" : "size-10 text-sm",
            )}
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === currentPage ? "page" : undefined}
            aria-label={`Ir a la página ${item}`}
            className={cn(
              baseButton,
              "font-medium",
              isCompact
                ? "h-8 min-w-8 rounded-full px-2 text-xs"
                : "h-10 min-w-10 rounded-merlin border px-3 text-sm",
              item === currentPage
                ? isCompact
                  ? "bg-merlin-ink text-merlin-surface"
                  : "border-merlin-ink bg-merlin-ink text-merlin-surface"
                : isCompact
                  ? "text-merlin-muted hover:bg-merlin-accent-soft hover:text-merlin-accent"
                  : "border-merlin-line bg-merlin-surface text-merlin-muted hover:border-merlin-accent hover:text-merlin-accent",
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={isLast}
        aria-label="Página siguiente"
        className={arrowButton}
      >
        <ArrowRight
          aria-hidden="true"
          className={arrowIconClassName}
          strokeWidth={1.75}
        />
      </button>
    </nav>
  )

  if (summary === undefined) {
    return nav
  }

  return (
    <footer
      className={cn(
        "flex flex-col items-center gap-4 border-t border-merlin-line pt-6 md:flex-row md:justify-between",
        className,
      )}
    >
      <p className="text-sm text-merlin-muted">{summary}</p>

      {nav}
    </footer>
  )
}
