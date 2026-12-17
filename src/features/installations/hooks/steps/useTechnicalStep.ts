import { useCallback, useMemo, useState } from "react"
import type { Installation } from "@/shared/types"
import type { TechnicalStepErrors, TechnicalStepForm } from "@/shared/lib/installations"
import { initialTechnical } from "@/shared/lib/installations"
import { validateDrop } from "@/shared/lib/function"

interface TechnicalStepOptions {
  /** Instalación existente. Cuando se envía, el asistente trabaja en modo edición. */
  installation?: Installation | null
}

/** Estado y validación del paso 3: programación, red y equipo. */
export function useTechnicalStep({ installation }: TechnicalStepOptions = {}) {
  const [technical, setTechnical] = useState<TechnicalStepForm>(() =>
    initialTechnical(installation),
  )
  const [attemptedTechnical, setAttemptedTechnical] = useState(false)

  const updateTechnicalField = useCallback(
    <K extends keyof TechnicalStepForm>(key: K, value: TechnicalStepForm[K]) => {
      setTechnical((previous) => ({ ...previous, [key]: value }))
    },
    [],
  )

  // Errores del paso de datos técnicos
  const technicalErrors = useMemo<TechnicalStepErrors>(() => {
    return {
      typeOfInstallation: !technical.typeOfInstallation
        ? "Selecciona el tipo de instalación"
        : undefined,

      dateOfInstallation: !technical.dateOfInstallation
        ? "La fecha de instalación es obligatoria"
        : undefined,

      dropStart: validateDrop(technical.dropStart),
      dropEnd: validateDrop(technical.dropEnd),
    }
  }, [technical])

  const isTechnicalValid = useMemo(
    () => Object.values(technicalErrors).every((error) => !error),
    [technicalErrors],
  )

  /** Igual que `fieldError`, para los campos de los datos técnicos. */
  const technicalFieldError = useCallback(
    (key: keyof TechnicalStepForm) => {
      if (!attemptedTechnical && !technical[key]) return undefined

      return technicalErrors[key]
    },
    [attemptedTechnical, technical, technicalErrors],
  )

  return {
    technical,
    updateTechnicalField,
    technicalFieldError,
    isTechnicalValid,
    attemptedTechnical,
    setAttemptedTechnical,
  }
}
