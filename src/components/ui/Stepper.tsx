import { Check, FileText } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/shared/lib/cn"

export type StepperStep = {
  /** Identificador del paso. */
  id: string
  /** Etiqueta corta del paso. */
  label: string
  /** Icono representativo; si se omite se usa un documento. */
  icon?: LucideIcon
}

export type StepperProps = {
  /** Pasos del asistente, en orden. */
  steps: StepperStep[]
  /** Índice del paso actual (base 0). */
  current: number
  /** Permite volver a un paso anterior ya visitado. */
  onSelect: (index: number) => void
  /** Etiqueta accesible del `nav`. */
  label?: string
  className?: string
}

/**
 * Indicador compacto de pasos del asistente. Los pasos completados muestran
 * un check y son navegables; los futuros quedan deshabilitados.
 */
export function Stepper({
  steps,
  current,
  onSelect,
  label = "Pasos del formulario",
  className,
}: StepperProps) {
  return (
    <nav aria-label={label} className={className}>
      <ol
        className={cn(
          "grid gap-2",
          steps.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4",
        )}
      >
        {steps.map((step, index) => {
          const Icon = step.icon ?? FileText
          const isCompleted = index < current
          const isActive = index === current
          const isReachable = index <= current

          return (
            <li key={step.id} className="min-w-0">
              <button
                type="button"
                onClick={() => onSelect(index)}
                disabled={!isReachable}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-2 rounded-merlin border px-2.5 py-4",
                  "text-left transition-colors duration-200",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merlin-accent",
                  isActive && "border-merlin-accent bg-merlin-accent-soft",
                  isCompleted &&
                    "border-merlin-success/40 bg-merlin-success-soft hover:border-merlin-success",
                  !isActive && !isCompleted && "border-merlin-line bg-merlin-surface",
                  !isReachable && "cursor-not-allowed opacity-60",
                  isReachable && "cursor-pointer",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold",
                    isActive && "bg-merlin-accent text-merlin-surface",
                    isCompleted && "bg-merlin-success text-merlin-surface",
                    !isActive && !isCompleted && "bg-merlin-bg text-merlin-faint",
                  )}
                >
                  {isCompleted ? (
                    <Check className="size-4" strokeWidth={2.25} />
                  ) : (
                    <Icon className="size-4" strokeWidth={1.75} />
                  )}
                </span>

                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="text-sm font-medium uppercase tracking-eyebrow text-merlin-faint">
                    Paso {index + 1}
                  </span>
                  <span
                    className={cn(
                      "truncate text-sm font-semibold",
                      isActive || isCompleted ? "text-merlin-ink" : "text-merlin-muted",
                    )}
                  >
                    {step.label}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
