import { FileText, MapPin, UserRound, Wrench } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Stepper } from "@/components/ui/Stepper"
import { INSTALLATION_STEPS } from "@/features/installations/hooks/useInstallationWizard"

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
    <Stepper
      label="Pasos de la instalación"
      steps={INSTALLATION_STEPS.map((step, index) => ({
        id: step.id,
        label: step.label,
        icon: STEP_ICONS[index] ?? FileText,
      }))}
      current={current}
      onSelect={onSelect}
    />
  )
}
