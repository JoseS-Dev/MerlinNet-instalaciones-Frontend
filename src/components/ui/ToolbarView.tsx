import type { ReactNode } from "react"
import { Search } from "lucide-react"
import { cn } from "@/shared/lib/cn"
import { Input } from "@/components/ui/Input"
import { Select, type SelectOption } from "@/components/ui/Select"

export type ToolbarFilter = {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  ariaLabel: string
  placeholder?: string
  disabled?: boolean
}

type ToolbarViewProps = {
  /** Valor del buscador. Si se omite `onQueryChange`, no se muestra el buscador. */
  query?: string
  onQueryChange?: (value: string) => void
  searchPlaceholder?: string
  searchLabel?: string
  disabled?: boolean
  /** Selector opcional de filtro. */
  filter?: ToolbarFilter
  /** Controles extra antes del buscador. */
  extra?: ReactNode
  /** Botones u otros controles al final de la barra. */
  actions?: ReactNode
  className?: string
}

/** Barra de herramientas reutilizable: buscador, filtro, controles extra y acciones. */
export function ToolbarView({
  query,
  onQueryChange,
  searchPlaceholder = "Buscar…",
  searchLabel = "Buscar",
  disabled = false,
  filter,
  extra,
  actions,
  className,
}: ToolbarViewProps) {
  const hasSearch = onQueryChange !== undefined

  if (!hasSearch && !filter && !extra && !actions) return null

  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center xl:justify-end",
        className,
      )}
    >
      {extra}

      {hasSearch && (
        <div className="md:w-72">
          <Input
            type="search"
            value={query ?? ""}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchLabel}
            maxLength={100}
            disabled={disabled}
            startIcon={
              <Search aria-hidden="true" className="size-4" strokeWidth={1.75} />
            }
            className="bg-merlin-surface pr-3"
          />
        </div>
      )}

      {filter && (
        <div className="md:w-48">
          <Select
            aria-label={filter.ariaLabel}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            options={filter.options}
            placeholder={filter.placeholder}
            disabled={filter.disabled ?? disabled}
            className="bg-merlin-surface"
          />
        </div>
      )}

      {actions}
    </div>
  )
}
