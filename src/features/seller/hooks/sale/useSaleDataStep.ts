import { useCallback, useMemo, useState } from "react"
import { TODAY_ISO } from "@/shared/config/constant"

/** Datos propios de la venta: plan contratado y fecha de la venta. */
export interface SaleDataForm {
  subscriptionPlanId: string
  dateOfSale: string
}

export type SaleDataErrors = Partial<Record<keyof SaleDataForm, string>>

export const EMPTY_SALE_DATA: SaleDataForm = {
  subscriptionPlanId: "",
  dateOfSale: TODAY_ISO,
}

interface SaleDataStepOptions {
  /** Datos precargados (modo edición de una venta). */
  initial?: Partial<SaleDataForm>
}

/**
 * Estado y validación del paso de datos de la venta: plan de suscripción y
 * fecha de la venta.
 */
export function useSaleDataStep({ initial }: SaleDataStepOptions = {}) {
  const [form, setForm] = useState<SaleDataForm>(() => ({
    ...EMPTY_SALE_DATA,
    ...initial,
  }))
  const [attempted, setAttempted] = useState(false)

  const updateField = useCallback(
    <K extends keyof SaleDataForm>(key: K, value: SaleDataForm[K]) => {
      setForm((previous) => ({ ...previous, [key]: value }))
    },
    [],
  )

  const errors = useMemo<SaleDataErrors>(() => {
    return {
      subscriptionPlanId: form.subscriptionPlanId
        ? undefined
        : "Selecciona el plan de suscripción",

      dateOfSale: !form.dateOfSale
        ? "La fecha de venta es obligatoria"
        : form.dateOfSale > TODAY_ISO
          ? "La fecha de venta no puede ser futura"
          : undefined,
    }
  }, [form])

  const canSubmit = useMemo(
    () => Object.values(errors).every((error) => !error),
    [errors],
  )

  /**
   * Devuelve el error de un campo solo si ya se intentó continuar o si el
   * campo tiene contenido (para no marcar en rojo al usuario desde el inicio).
   */
  const fieldError = useCallback(
    (key: keyof SaleDataForm) => {
      if (!attempted && !form[key]) return undefined

      return errors[key]
    },
    [attempted, errors, form],
  )

  return {
    form,
    updateField,
    errors,
    canSubmit,
    attempted,
    setAttempted,
    fieldError,
  }
}

export type SaleDataStepState = ReturnType<typeof useSaleDataStep>
