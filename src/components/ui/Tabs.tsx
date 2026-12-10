import { useId, useState } from "react"
import type { ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

export type TabItem = {
  /** Identificador de la pestaña. */
  id: string
  /** Texto visible de la pestaña. */
  label: string
  /** Contenido de la pestaña. */
  content: ReactNode
  /** Icono opcional junto a la etiqueta. */
  icon?: ReactNode
  /** Cantidad de elementos asociados (se muestra como contador). */
  count?: number
}

export type TabsProps = {
  items: TabItem[]
  /** Pestaña activa inicial. Por defecto, la primera. */
  defaultTab?: string
  className?: string
}

/**
 * Pestañas accesibles: se usan roles `tablist`, `tab` y `tabpanel`,
 * con navegación por flechas y soporte de teclado.
 */
export function Tabs({ items, defaultTab, className }: TabsProps) {
  const baseId = useId()
  const initialTab =
    defaultTab && items.some((item) => item.id === defaultTab)
      ? defaultTab
      : items[0]?.id

  const [activeTab, setActiveTab] = useState<string | undefined>(initialTab)

  const active = items.find((item) => item.id === activeTab) ?? items[0]

  if (!active) return null

  // Mueve el foco y la selección entre pestañas con las flechas del teclado
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const index = items.findIndex((item) => item.id === active.id)
    let nextIndex = index

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % items.length
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + items.length) % items.length
    } else if (event.key === "Home") {
      nextIndex = 0
    } else if (event.key === "End") {
      nextIndex = items.length - 1
    } else {
      return
    }

    event.preventDefault()
    setActiveTab(items[nextIndex].id)

    const target = document.getElementById(`${baseId}-tab-${items[nextIndex].id}`)
    target?.focus()
  }

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div
        role="tablist"
        aria-label="Secciones de la instalación"
        className="flex gap-1 overflow-x-auto border-b border-merlin-line
        pb-px scrollbar-none"
      >
        {items.map((item) => {
          const isActive = item.id === active.id

          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(item.id)}
              onKeyDown={handleKeyDown}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-4 py-3",
                "text-sm font-medium transition-colors duration-200",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-merlin-accent",
                isActive
                  ? "border-merlin-accent text-merlin-accent"
                  : "border-transparent text-merlin-muted hover:border-merlin-line-2 hover:text-merlin-ink",
              )}
            >
              {item.icon}

              {item.label}

              {typeof item.count === "number" && item.count > 0 && (
                <span
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-pill px-1.5",
                    "text-xs font-semibold",
                    isActive
                      ? "bg-merlin-accent-soft text-merlin-accent"
                      : "bg-merlin-bg text-merlin-faint",
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div
        id={`${baseId}-panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active.id}`}
        tabIndex={0}
        className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merlin-accent"
      >
        {active.content}
      </div>
    </div>
  )
}
