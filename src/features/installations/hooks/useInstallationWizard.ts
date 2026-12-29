import { useCallback, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { InstallationService } from "@/features/technical/api/installations/installation/installation.api"
import { installationKeys } from "@/shared/hooks/installation/useInstallation"
import { metricKeys } from "@/shared/hooks/useMetric"
import { ApiError } from "@/shared/lib/error"
import { toDateInputValue } from "@/shared/lib/installations"
import type { ResolvedAddress } from "@/shared/lib/installations"
import type { Installation, Sale } from "@/shared/types"
import {
  NAME_LIMIT,
  EMAIL_LIMIT,
  IDENTIFICATION_LIMIT,
  TODAY_ISO,
  ADDRESS_COMPLETE_LIMIT,
  ADDRESS_PART_LIMIT,
  HOUSE_NUMBER_LIMIT,
  FEEDER_LIMIT,
  BUFFER_LIMIT,
  NAP_PORT_LIMIT,
  NAP_CODE_LIMIT,
  NAP_VALUE_LIMIT,
  ONU_SERIAL_LIMIT,
  RECEIVER_VALUE_LIMIT,
  DROP_LIMIT,
  MAX_NAP_PHOTOS,
} from "@/shared/config/constant"
import { useClientStep } from "@/features/installations/hooks/steps/useClientStep"
import { useAddressStep } from "@/features/installations/hooks/steps/useAddressStep"
import { useTechnicalStep } from "@/features/installations/hooks/steps/useTechnicalStep"
import { useArchivesStep } from "@/features/installations/hooks/steps/useArchivesStep"
import { buildInstallationFormData } from "@/features/installations/hooks/buildInstallationFormData"
import { useInstallationAssets } from "@/shared/hooks/installation/useInstallationAssets"

/** Pasos del asistente de creación de una instalación. */
export const INSTALLATION_STEPS = [
  {
    id: "client",
    label: "Datos personales",
    description: "Cliente, plan y cuadrilla que realiza la instalación.",
  },
  {
    id: "address",
    label: "Dirección",
    description: "Ubicación donde se prestará el servicio.",
  },
  {
    id: "technical",
    label: "Datos técnicos",
    description: "Programación, red y equipo del servicio.",
  },
  {
    id: "archives",
    label: "Archivos y materiales",
    description: "Fotos de la NAP y materiales utilizados.",
  },
] as const

export type InstallationStepId = (typeof INSTALLATION_STEPS)[number]["id"]

const installationService = new InstallationService()

interface InstallationWizardOptions {
  /** Instalación existente. Cuando se envía, el asistente trabaja en modo edición. */
  installation?: Installation | null
}

/**
 * Estado y validación del asistente de instalaciones.
 *
 * Orquesta los cuatro pasos (cliente y foto, dirección con mapa, datos
 * técnicos y archivos y materiales). Cada paso tiene su propio hook; este
 * hook centraliza la navegación, el envío final y las constantes de límites.
 * Si recibe una instalación, precarga sus datos y guarda los cambios con
 * `PATCH /installation/:id`.
 */
export function useInstallationWizard({
  installation,
}: InstallationWizardOptions = {}) {
  const isEditing = Boolean(installation)
  const queryClient = useQueryClient()
  const [step, setStep] = useState(0)
  // Estado del envío final al backend
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  // Venta que se asocia a la instalación: sus datos rellenan los pasos 1 y 2
  const [linkedSale, setLinkedSale] = useState<Sale | null>(
    () => installation?.sale ?? null,
  )

  // Las fotos de la NAP y la cédula pueden estar en disco o en S3: el backend
  // devuelve la URL (pública o firmada) de cada archivo
  const assets = useInstallationAssets(installation, { enabled: Boolean(installation) })

  const client = useClientStep({
    installation,
    identificationUrl: assets.identificationUrl,
  })
  const addressStep = useAddressStep({ installation })
  const technicalStep = useTechnicalStep({ installation })
  const archives = useArchivesStep({ installation, napUrls: assets.napUrls })

  /**
   * Asocia una venta a la instalación.
   *
   * Los datos del cliente de la venta rellenan el paso 1 y su dirección el
   * paso 2; el backend reutiliza ese mismo cliente y esa misma dirección, así
   * que los campos quedan bloqueados mientras haya una venta asociada.
   */
  const selectSale = useCallback(
    (sale: Sale) => {
      setLinkedSale(sale)

      const saleClient = sale.client
      if (saleClient) {
        client.updateField("nameClient", saleClient.nameClient ?? "")
        client.updateField(
          "identificationClient",
          saleClient.identificationClient ?? "",
        )
        client.updateField(
          "dateOfBirth",
          toDateInputValue(saleClient.dateOfBirth),
        )
        client.updateField("emailClient", saleClient.emailClient ?? "")
        client.updateField("mainPhoneNumber", saleClient.mainPhoneNumber ?? "")
        client.updateField(
          "secondaryPhoneNumber",
          saleClient.secondaryPhoneNumber ?? "",
        )
      }

      if (sale.subscriptionPlanId) {
        client.updateField("subscriptionPlanId", String(sale.subscriptionPlanId))
      }

      const saleAddress = sale.address
      if (saleAddress) {
        addressStep.applyAddress({
          urbanization: saleAddress.urbanization ?? "",
          street: saleAddress.street ?? "",
          houseNumber: saleAddress.houseNumber ?? "",
          addressComplete: saleAddress.addressComplete ?? "",
        })
      }

      if (sale.geolocationLatitude != null && sale.geolocationLongitude != null) {
        const latitude = Number(sale.geolocationLatitude)
        const longitude = Number(sale.geolocationLongitude)

        if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
          addressStep.applyLocation({ latitude, longitude })
        }
      }
    },
    [addressStep, client],
  )

  /**
   * Aplica el punto elegido en el mapa.
   *
   * Con una venta asociada la dirección no se modifica: el punto viene de la
   * venta y el backend reutiliza su dirección.
   */
  const applyLocation = useCallback(
    (resolved: ResolvedAddress) => {
      if (linkedSale) return
      addressStep.applyLocation(resolved)
    },
    [addressStep, linkedSale],
  )

  /** Quita la asociación con la venta y deja los campos editables. */  const clearSale = useCallback(() => {
    setLinkedSale(null)

    // En edición el cliente y la dirección ya pertenecen a la instalación
    if (isEditing) return

    client.updateField("nameClient", "")
    client.updateField("identificationClient", "")
    client.updateField("dateOfBirth", "")
    client.updateField("emailClient", "")
    client.updateField("mainPhoneNumber", "")
    client.updateField("secondaryPhoneNumber", "")

    addressStep.applyAddress({
      urbanization: "",
      street: "",
      houseNumber: "",
      addressComplete: "",
    })
  }, [addressStep, client, isEditing])

  const { canContinue, attempted, setAttempted } = client
  const { isAddressValid, setAttemptedAddress } = addressStep
  const { isTechnicalValid, setAttemptedTechnical } = technicalStep

  // Validez del paso que se está mostrando
  const isCurrentStepValid =
    step === 0
      ? canContinue
      : step === 1
        ? isAddressValid
        : step === 2
          ? isTechnicalValid
          : true

  // Valida el paso actual; si es correcto, avanza al siguiente
  const goNext = useCallback(() => {
    if (step >= INSTALLATION_STEPS.length - 1) return

    if (step === 0 && !canContinue) {
      setAttempted(true)
      return
    }

    if (step === 1 && !isAddressValid) {
      setAttemptedAddress(true)
      return
    }

    if (step === 2 && !isTechnicalValid) {
      setAttemptedTechnical(true)
      return
    }

    setSubmitError(null)
    setStep(step + 1)
  }, [
    canContinue,
    isAddressValid,
    isTechnicalValid,
    setAttempted,
    setAttemptedAddress,
    setAttemptedTechnical,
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

  const isLastStep = step === INSTALLATION_STEPS.length - 1
  const currentStep = INSTALLATION_STEPS[step]

  /**
   * Revisa los pasos anteriores y envía la instalación como `FormData`.
   *
   * Si algún paso quedó incompleto, lleva al usuario hasta él en vez de
   * enviar una petición que el backend rechazaría. En edición se usa
   * `PATCH /installation/:id`; en creación, `POST /installation`.
   */
  const submitInstallation = useCallback(async () => {
    if (!canContinue) {
      setStep(0)
      setAttempted(true)
      setSubmitError("Revisa los datos del cliente")
      return { success: false, message: "Revisa los datos del cliente" }
    }

    if (!isAddressValid) {
      setStep(1)
      setAttemptedAddress(true)
      setSubmitError("Revisa la dirección de la instalación")
      return { success: false, message: "Revisa la dirección de la instalación" }
    }

    if (!isTechnicalValid) {
      setStep(2)
      setAttemptedTechnical(true)
      setSubmitError("Revisa los datos técnicos")
      return { success: false, message: "Revisa los datos técnicos" }
    }

    setIsSubmitting(true)
    setSubmitError(null)

    const data = buildInstallationFormData({
      form: client.form,
      address: addressStep.address,
      location: addressStep.location,
      technical: technicalStep.technical,
      napPhotos: archives.napPhotos,
      materialsUsed: archives.materialsUsed,
      photo: client.photo,
      removeIdentification: client.removeIdentification,
      saleId: linkedSale?.id ?? null,
      removeSale: isEditing && !linkedSale && Boolean(installation?.saleId),
      isEditing,
    })

    try {
      const response = installation
        ? await installationService.updateInstallation(installation.id, data)
        : await installationService.createInstallation(data)

      if (!response?.success) {
        throw new Error(
          isEditing
            ? "No se pudo actualizar la instalación"
            : "No se pudo crear la instalación",
        )
      }

      // El asistente guarda con el servicio directo: hay que invalidar el
      // listado y las métricas del dashboard para que muestren el cambio
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: installationKeys.all }),
        queryClient.invalidateQueries({ queryKey: metricKeys.all }),
      ])

      return { success: true }
    } catch (error) {
      const fallback = isEditing
        ? "No se pudo actualizar la instalación. Inténtalo de nuevo."
        : "No se pudo crear la instalación. Inténtalo de nuevo."
      const message = error instanceof ApiError ? error.message : fallback

      setSubmitError(message)
      return { success: false, message }
    } finally {
      setIsSubmitting(false)
    }
  }, [
    addressStep.address,
    addressStep.location,
    archives.materialsUsed,
    archives.napPhotos,
    canContinue,
    client.form,
    client.photo,
    client.removeIdentification,
    installation,
    isAddressValid,
    isEditing,
    isTechnicalValid,
    queryClient,
    setAttempted,
    setAttemptedAddress,
    setAttemptedTechnical,
    technicalStep.technical,
    linkedSale,
  ])

  return {
    // Modo del asistente
    isEditing,
    // Navegación
    step,
    currentStep,
    isLastStep,
    isCurrentStepValid,
    goNext,
    goBack,
    goToStep,
    // Formulario del paso 1
    form: client.form,
    updateField: client.updateField,
    fieldError: client.fieldError,
    canContinue: client.canContinue,
    attempted,
    // Dirección (paso 2)
    address: addressStep.address,
    updateAddressField: addressStep.updateAddressField,
    addressFieldError: addressStep.addressFieldError,
    isAddressValid,
    location: addressStep.location,
    applyLocation,
    clearLocation: addressStep.clearLocation,
    // Datos técnicos (paso 3)
    technical: technicalStep.technical,
    updateTechnicalField: technicalStep.updateTechnicalField,
    technicalFieldError: technicalStep.technicalFieldError,
    isTechnicalValid,
    // Foto de la cédula
    photo: client.photo,
    photoPreview: client.photoPreview,
    photoError: client.photoError,
    selectPhoto: client.selectPhoto,
    // Venta asociada (rellena los pasos 1 y 2)
    linkedSale,
    isLinkedToSale: Boolean(linkedSale),
    selectSale,
    clearSale,
    // Archivos y materiales (paso 4)
    napPhotos: archives.napPhotos,
    napPhotoError: archives.napPhotoError,
    addNapPhotos: archives.addNapPhotos,
    removeNapPhoto: archives.removeNapPhoto,
    materialsUsed: archives.materialsUsed,
    addMaterial: archives.addMaterial,
    removeMaterial: archives.removeMaterial,
    // Envío final al backend
    isSubmitting,
    submitError,
    submitInstallation,
    // Constantes expuestas para el formulario
    limits: {
      nameLimit: NAME_LIMIT,
      emailLimit: EMAIL_LIMIT,
      identificationLimit: IDENTIFICATION_LIMIT,
      maxBirthDate: TODAY_ISO,
      addressCompleteLimit: ADDRESS_COMPLETE_LIMIT,
      addressPartLimit: ADDRESS_PART_LIMIT,
      houseNumberLimit: HOUSE_NUMBER_LIMIT,
      feederLimit: FEEDER_LIMIT,
      bufferLimit: BUFFER_LIMIT,
      napPortLimit: NAP_PORT_LIMIT,
      napCodeLimit: NAP_CODE_LIMIT,
      napValueLimit: NAP_VALUE_LIMIT,
      onuSerialLimit: ONU_SERIAL_LIMIT,
      receiverValueLimit: RECEIVER_VALUE_LIMIT,
      dropLimit: DROP_LIMIT,
      napPhotoLimit: MAX_NAP_PHOTOS,
    },
  }
}

export type InstallationWizardState = ReturnType<typeof useInstallationWizard>
