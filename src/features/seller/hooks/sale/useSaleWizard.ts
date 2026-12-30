import { useCallback, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useClientStep } from "@/features/installations/hooks/steps/useClientStep"
import { useAddressStep } from "@/features/installations/hooks/steps/useAddressStep"
import { useClientIdentificationUrl } from "@/features/seller/hooks/client/useClient"
import { useSaleMutations } from "./useSale"
import { useSaleDataStep } from "./useSaleDataStep"
import { buildSaleFormData } from "./buildSaleFormData"
import { initialSaleData, initialSaleLocation } from "@/shared/lib/sales"
import { metricKeys } from "@/shared/hooks/useMetric"
import { ApiError } from "@/shared/lib/error"
import type { Sale } from "@/shared/types"

/** Pasos del asistente de ventas. */
export const SALE_STEPS = [
  {
    id: "client",
    label: "Datos del cliente",
    description: "Información personal del cliente y foto de su cédula.",
  },
  {
    id: "address",
    label: "Dirección",
    description: "Ubicación donde se prestará el servicio.",
  },
  {
    id: "sale",
    label: "Datos de la venta",
    description: "Plan de suscripción y fecha de la venta.",
  },
] as const

export type SaleStepId = (typeof SALE_STEPS)[number]["id"]

interface SaleWizardOptions {
  /** Vendedor al que se asigna la venta (el usuario autenticado). */
  sellerId?: number
  /** Venta existente. Cuando se envía, el asistente trabaja en modo edición. */
  sale?: Sale | null
}

/**
 * Estado y validación del asistente de ventas.
 *
 * Reutiliza los pasos de cliente y dirección del asistente de instalaciones
 * (sin cuadrilla) y añade el paso propio de la venta: plan y fecha.
 *
 * Si recibe una venta, precarga sus datos y guarda los cambios con
 * `PATCH /sale/:id`; si no, crea la venta con `POST /sale`.
 */
export function useSaleWizard({ sellerId, sale }: SaleWizardOptions = {}) {
  const queryClient = useQueryClient()
  const isEditing = Boolean(sale)
  const [step, setStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // La foto de la cédula del cliente puede estar en disco o en S3: el backend
  // devuelve su URL (pública o firmada)
  const clientId = sale?.client?.id
  const { identificationUrl } = useClientIdentificationUrl(
    clientId,
    Boolean(clientId),
  )

  // La venta no lleva cuadrilla: se asigna al crear la instalación
  const client = useClientStep({
    requireTeam: false,
    client: sale?.client ?? null,
    identificationUrl,
  })
  const addressStep = useAddressStep({
    address: sale?.address ?? null,
    location: initialSaleLocation(sale),
  })
  const saleData = useSaleDataStep({
    initial: sale ? initialSaleData(sale) : undefined,
  })
  const { createSale, updateSale } = useSaleMutations()

  const { canContinue, attempted, setAttempted } = client
  const { isAddressValid, setAttemptedAddress } = addressStep
  const { canSubmit: isSaleValid, setAttempted: setAttemptedSale } = saleData

  // Validez del paso que se está mostrando
  const isCurrentStepValid =
    step === 0 ? canContinue : step === 1 ? isAddressValid : isSaleValid

  const isLastStep = step === SALE_STEPS.length - 1
  const currentStep = SALE_STEPS[step]

  // Valida el paso actual; si es correcto, avanza al siguiente
  const goNext = useCallback(() => {
    if (step >= SALE_STEPS.length - 1) return

    if (step === 0 && !canContinue) {
      setAttempted(true)
      return
    }

    if (step === 1 && !isAddressValid) {
      setAttemptedAddress(true)
      return
    }

    setSubmitError(null)
    setStep(step + 1)
  }, [
    canContinue,
    isAddressValid,
    setAttempted,
    setAttemptedAddress,
    step,
  ])

  const goBack = useCallback(() => {
    setSubmitError(null)
    setStep((current) => Math.max(0, current - 1))
  }, [])

  // Al retroceder a un paso anterior se limpia el aviso de validación
  const goToStep = useCallback((index: number) => {
    setSubmitError(null)
    setStep((current) => (index <= current ? index : current))
  }, [])

  /**
   * Revisa los pasos anteriores y envía la venta como `FormData`.
   *
   * Si algún paso quedó incompleto, lleva al usuario hasta él en vez de
   * enviar una petición que el backend rechazaría. En edición se usa
   * `PATCH /sale/:id`; en creación, `POST /sale`.
   */
  const submitSale = useCallback(async () => {
    if (!isEditing && !sellerId) {
      setSubmitError("No se pudo identificar al vendedor")
      return { success: false, message: "No se pudo identificar al vendedor" }
    }

    if (!canContinue) {
      setStep(0)
      setAttempted(true)
      setSubmitError("Revisa los datos del cliente")
      return { success: false, message: "Revisa los datos del cliente" }
    }

    if (!isAddressValid) {
      setStep(1)
      setAttemptedAddress(true)
      setSubmitError("Revisa la dirección de la venta")
      return { success: false, message: "Revisa la dirección de la venta" }
    }

    if (!isSaleValid) {
      setStep(2)
      setAttemptedSale(true)
      setSubmitError("Revisa los datos de la venta")
      return { success: false, message: "Revisa los datos de la venta" }
    }

    setIsSubmitting(true)
    setSubmitError(null)

    const data = buildSaleFormData({
      form: client.form,
      address: addressStep.address,
      location: addressStep.location,
      sale: saleData.form,
      photo: client.photo,
      sellerId,
      removeIdentification: client.removeIdentification,
      isEditing,
    })

    try {
      const response = isEditing
        ? await updateSale(sale!.id, data)
        : await createSale(data)

      if (!response?.success) {
        throw new Error(
          isEditing
            ? "No se pudo actualizar la venta"
            : "No se pudo crear la venta",
        )
      }

      // Las métricas del panel del vendedor también dependen de las ventas
      await queryClient.invalidateQueries({ queryKey: metricKeys.all })

      return { success: true }
    } catch (error) {
      const fallback = isEditing
        ? "No se pudo actualizar la venta. Inténtalo de nuevo."
        : "No se pudo crear la venta. Inténtalo de nuevo."
      const message = error instanceof ApiError ? error.message : fallback

      setSubmitError(message)
      return { success: false, message }
    } finally {
      setIsSubmitting(false)
    }
  }, [
    addressStep.address,
    addressStep.location,
    canContinue,
    client.form,
    client.photo,
    client.removeIdentification,
    createSale,
    isAddressValid,
    isEditing,
    isSaleValid,
    queryClient,
    sale,
    saleData.form,
    sellerId,
    setAttempted,
    setAttemptedAddress,
    setAttemptedSale,
    updateSale,
  ])

  return {
    // Modo del asistente y estado actual de la venta
    isEditing,
    status: sale?.status,
    // Navegación
    step,
    currentStep,
    isLastStep,
    isCurrentStepValid,
    goNext,
    goBack,
    goToStep,
    // Paso 1: datos del cliente
    form: client.form,
    updateField: client.updateField,
    fieldError: client.fieldError,
    canContinue: client.canContinue,
    attempted,
    photo: client.photo,
    photoPreview: client.photoPreview,
    photoError: client.photoError,
    selectPhoto: client.selectPhoto,
    // Paso 2: dirección
    address: addressStep.address,
    updateAddressField: addressStep.updateAddressField,
    addressFieldError: addressStep.addressFieldError,
    isAddressValid: addressStep.isAddressValid,
    location: addressStep.location,
    applyLocation: addressStep.applyLocation,
    clearLocation: addressStep.clearLocation,
    // Paso 3: datos de la venta
    saleForm: saleData.form,
    updateSaleField: saleData.updateField,
    saleFieldError: saleData.fieldError,
    isSaleValid: saleData.canSubmit,
    // Envío final al backend
    isSubmitting,
    submitError,
    submitSale,
  }
}

export type SaleWizardState = ReturnType<typeof useSaleWizard>
