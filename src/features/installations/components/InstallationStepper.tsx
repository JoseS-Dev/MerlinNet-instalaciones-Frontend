import { Check, FileText, MapPin, UserRound, Wrench } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { INSTALLATION_STEPS } from "@/features/installations/hooks/useInstallationWizard"
import { cn } from "@/shared/lib/cn"

// Icono representativo de cada paso, en el mismo orden que INSTALLATION_STEPS
const STEP_ICONS: LucideIcon[] = [UserRound, MapPin, Wrench, FileText]

interface InstallationStepperProps {
  /** Índice del paso actual (base 0). */
  current: number
  /** Permite volver a un paso anterior ya visitado. */
  onSelect: (index: number) => void
}

/**
 * Indicador compacto de pasos del asistente. Los pasos completados
 * muestran un check y son navegables; los futuros quedan deshabilitados.
 */
export function InstallationStepper({ current, onSelect }: InstallationStepperProps) {
  return (
    <nav aria-label="Pasos de la instalación">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {INSTALLATION_STEPS.map((step, index) => {
          const Icon = STEP_ICONS[index] ?? FileText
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
                      "truncate text-md font-semibold",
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
