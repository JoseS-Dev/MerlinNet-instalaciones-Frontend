import { Check } from "lucide-react"
import { cn } from "@/shared/lib/cn"

export type WizardStep = {
  id: string
  label: string
  description?: string
}

export type StepIndicatorProps = {
  steps: WizardStep[]
  /** Índice del paso activo. */
  current: number
  /** Índices de los pasos ya completados. */
  completed?: number[]
  className?: string
}

/**
 * Indicador de progreso del asistente.
 *
 * El paso activo se marca con `aria-current="step"` y los completados con
 * `aria-label`, de modo que el estado no dependa solo del color.
 */
export function StepIndicator({
  steps,
  current,
  completed = [],
  className,
}: StepIndicatorProps) {
  return (
    <ol
      className={cn("flex w-full items-center gap-2", className)}
      aria-label="Progreso del registro"
    >
      {steps.map((step, index) => {
        const isActive = index === current
        const isDone = completed.includes(index)
        const isLast = index === steps.length - 1

        return (
          <li
            key={step.id}
            className={cn(
              "flex items-center gap-2",
              !isLast && "flex-1",
            )}
          >
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border text-sm font-semibold",
                  "transition-colors duration-200",
                  isActive && "border-merlin-accent bg-merlin-accent text-merlin-surface",
                  isDone && !isActive && "border-merlin-accent/40 bg-merlin-accent-soft text-merlin-accent",
                  !isActive && !isDone && "border-merlin-line bg-merlin-surface text-merlin-faint",
                )}
              >
                {isDone && !isActive ? (
                  <Check className="size-4" strokeWidth={2.5} />
                ) : (
                  index + 1
                )}
              </span>

              <span className="flex flex-col">
                <span
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "text-sm font-medium leading-tight",
                    isActive && "text-merlin-ink",
                    isDone && !isActive && "text-merlin-muted",
                    !isActive && !isDone && "text-merlin-faint",
                  )}
                >
                  {step.label}
                </span>

                {step.description && (
                  <span className="hidden text-xs text-merlin-faint sm:block">
                    {step.description}
                  </span>
                )}
              </span>
            </div>

            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "h-px flex-1 transition-colors duration-200",
                  isDone ? "bg-merlin-accent/40" : "bg-merlin-line",
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
