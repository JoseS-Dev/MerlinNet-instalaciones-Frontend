import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { InstallationService } from "@/features/technical/api/installations/installation/installation.api"
import { ApiError } from "@/shared/lib/error"
import { validateDrop } from "@/shared/lib/function"
import { IDENTIFICATION_REGEX, PHONE_REGEX, EMAIL_REGEX } from "@/shared/validate/registerValidation"
import type {
  AddressStepErrors,
  AddressStepForm,
  ClientStepErrors,
  ClientStepForm,
  TechnicalStepForm,
  TechnicalStepErrors,
  GeoPoint,
  NapPhoto,
  SelectedMaterial,
  ResolvedAddress
} from "@/shared/lib/installations"
import {
  EMPTY_ADDRESS,
  EMPTY_FORM,
  EMPTY_TECHNICAL,

} from '@/shared/lib/installations'
import {
  NAME_LIMIT,
  NAME_MIN_LENGTH,
  EMAIL_LIMIT,
  IDENTIFICATION_LIMIT,
  TODAY_ISO,
  ADDRESS_COMPLETE_MIN_LENGTH,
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
  MAX_PHOTO_BYTES
} from '@/shared/config/constant'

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

/** Devuelve `undefined` para los textos vacíos, para no enviarlos al backend. */
function optionalText(value: string) {
  const trimmed = value.trim()
  return trimmed ? trimmed : undefined
}

/**
 * Estado y validación del asistente de instalaciones.
 *
 * Los pasos 1 (cliente y foto), 2 (dirección con mapa), 3 (datos técnicos) y
 * 4 (archivos y materiales) están implementados.
 */
export function useInstallationWizard() {
  const [step, setStep] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [form, setForm] = useState<ClientStepForm>(EMPTY_FORM)
  const [address, setAddress] = useState<AddressStepForm>(EMPTY_ADDRESS)
  const [location, setLocation] = useState<GeoPoint | null>(null)
  const [attemptedAddress, setAttemptedAddress] = useState(false)
  const [technical, setTechnical] = useState<TechnicalStepForm>(EMPTY_TECHNICAL)
  const [attemptedTechnical, setAttemptedTechnical] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  // Fotos de la NAP y materiales usados (paso 4)
  const [napPhotos, setNapPhotos] = useState<NapPhoto[]>([])
  const [napPhotoError, setNapPhotoError] = useState<string | null>(null)
  const [materialsUsed, setMaterialsUsed] = useState<SelectedMaterial[]>([])
  // Estado del envío final al backend
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  // URL del objeto que se está previsualizando, para revocarla al cambiar la foto
  const previewUrlRef = useRef<string | null>(null)
  // Última lista de fotos de la NAP, para revocar sus URLs al desmontar
  const napPhotosRef = useRef<NapPhoto[]>([])

  // Libera la URL de la vista previa al desmontar el asistente
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  // Mantiene la referencia y libera las URLs de la NAP al desmontar
  useEffect(() => {
    napPhotosRef.current = napPhotos
  }, [napPhotos])

  useEffect(() => {
    return () => {
      napPhotosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl))
    }
  }, [])

  const updateField = useCallback(
    <K extends keyof ClientStepForm>(key: K, value: ClientStepForm[K]) => {
      setForm((previous) => ({ ...previous, [key]: value }))
    },
    [],
  )

  const updateAddressField = useCallback(
    <K extends keyof AddressStepForm>(key: K, value: AddressStepForm[K]) => {
      setAddress((previous) => ({ ...previous, [key]: value }))
    },
    [],
  )

  /**
   * Aplica el punto elegido en el mapa. Si el geocodificador inverso devolvió
   * una dirección, reemplaza los campos; si no, solo guarda las coordenadas
   * para no borrar lo que el usuario haya escrito a mano.
   */
  const applyLocation = useCallback((resolved: ResolvedAddress) => {
    setLocation({ latitude: resolved.latitude, longitude: resolved.longitude })
    if (resolved.address) setAddress(resolved.address)
  }, [])

  // Limpia el punto y las coordenadas elegidas en el mapa
  const clearLocation = useCallback(() => {
    setLocation(null)
  }, [])

  const updateTechnicalField = useCallback(
    <K extends keyof TechnicalStepForm>(key: K, value: TechnicalStepForm[K]) => {
      setTechnical((previous) => ({ ...previous, [key]: value }))
    },
    [],
  )

  // Errores del primer paso; se muestran al enviar o al escribir en el campo
  const errors = useMemo<ClientStepErrors>(() => {
    const trimmedName = form.nameClient.trim()
    const identification = form.identificationClient.trim().toUpperCase()
    const email = form.emailClient.trim()
    const mainPhone = form.mainPhoneNumber.trim()
    const secondaryPhone = form.secondaryPhoneNumber.trim()

    return {
      nameClient: !trimmedName
        ? "El nombre del cliente es obligatorio"
        : trimmedName.length < NAME_MIN_LENGTH
          ? `Escribe al menos ${NAME_MIN_LENGTH} caracteres`
          : undefined,

      identificationClient: !identification
        ? "La identificación es obligatoria"
        : !IDENTIFICATION_REGEX.test(identification)
          ? "Formato inválido (ej. V-12345678)"
          : undefined,

      emailClient: !email
        ? "El correo electrónico es obligatorio"
        : !EMAIL_REGEX.test(email)
          ? "El correo electrónico no es válido"
          : undefined,

      dateOfBirth: !form.dateOfBirth
        ? "La fecha de nacimiento es obligatoria"
        : form.dateOfBirth > TODAY_ISO
          ? "La fecha de nacimiento no puede ser futura"
          : undefined,

      mainPhoneNumber: !mainPhone
        ? "El teléfono principal es obligatorio"
        : !PHONE_REGEX.test(mainPhone)
          ? "Debe contener exactamente 11 dígitos"
          : undefined,

      secondaryPhoneNumber:
        secondaryPhone && !PHONE_REGEX.test(secondaryPhone)
          ? "Debe contener exactamente 11 dígitos"
          : undefined,

      teamId: !form.teamId ? "Selecciona la cuadrilla que realiza la instalación" : undefined,
    }
  }, [form])

  const canContinue = useMemo(
    () => Object.values(errors).every((error) => !error),
    [errors],
  )

  // Errores del paso de dirección
  const addressErrors = useMemo<AddressStepErrors>(() => {
    const complete = address.addressComplete.trim().replace(/\s+/g, " ")
    const urbanization = address.urbanization.trim()
    const street = address.street.trim()
    const houseNumber = address.houseNumber.trim()

    return {
      addressComplete: !complete
        ? "La dirección completa es obligatoria"
        : complete.length < ADDRESS_COMPLETE_MIN_LENGTH
          ? `Escribe al menos ${ADDRESS_COMPLETE_MIN_LENGTH} caracteres`
          : complete.length > ADDRESS_COMPLETE_LIMIT
            ? `No puede superar los ${ADDRESS_COMPLETE_LIMIT} caracteres`
            : undefined,

      urbanization:
        urbanization.length > ADDRESS_PART_LIMIT
          ? `No puede superar los ${ADDRESS_PART_LIMIT} caracteres`
          : undefined,

      street:
        street.length > ADDRESS_PART_LIMIT
          ? `No puede superar los ${ADDRESS_PART_LIMIT} caracteres`
          : undefined,

      houseNumber:
        houseNumber.length > HOUSE_NUMBER_LIMIT
          ? `No puede superar los ${HOUSE_NUMBER_LIMIT} caracteres`
          : undefined,
    }
  }, [address])

  const isAddressValid = useMemo(
    () => Object.values(addressErrors).every((error) => !error),
    [addressErrors],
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

  // Validez del paso que se está mostrando
  const isCurrentStepValid =
    step === 0
      ? canContinue
      : step === 1
        ? isAddressValid
        : step === 2
          ? isTechnicalValid
          : true

  /**
   * Devuelve el error de un campo solo si ya se intentó continuar o si el
   * campo tiene contenido (para no marcar en rojo al usuario desde el inicio).
   */
  const fieldError = useCallback(
    (key: keyof ClientStepForm) => {
      if (!attempted && !form[key]) return undefined

      return errors[key]
    },
    [attempted, errors, form],
  )

  /**
   * Igual que `fieldError`, para los campos de la dirección.
   */
  const addressFieldError = useCallback(
    (key: keyof AddressStepForm) => {
      if (!attemptedAddress && !address[key]) return undefined

      return addressErrors[key]
    },
    [address, addressErrors, attemptedAddress],
  )

  /** Igual que `fieldError`, para los campos de los datos técnicos. */
  const technicalFieldError = useCallback(
    (key: keyof TechnicalStepForm) => {
      if (!attemptedTechnical && !technical[key]) return undefined

      return technicalErrors[key]
    },
    [attemptedTechnical, technical, technicalErrors],
  )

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
  }, [canContinue, isAddressValid, isTechnicalValid, step])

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

  // Selecciona (o quita) la foto de la cédula validando tipo y tamaño
  const selectPhoto = useCallback((file: File | null) => {
    setPhotoError(null)

    // Libera la vista previa anterior antes de reemplazarla o quitarla
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setPhotoPreview(null)

    if (!file) {
      setPhoto(null)
      return
    }

    if (!file.type.startsWith("image/")) {
      setPhotoError("El archivo debe ser una imagen (JPG, PNG o WEBP)")
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("La imagen no puede superar los 10 MB")
      return
    }

    const previewUrl = URL.createObjectURL(file)
    previewUrlRef.current = previewUrl
    setPhotoPreview(previewUrl)
    setPhoto(file)
  }, [])

  // Agrega fotos de la NAP validando tipo, tamaño y el máximo del backend
  const addNapPhotos = useCallback(
    (files: File[]) => {
      const available = MAX_NAP_PHOTOS - napPhotos.length

      if (available <= 0) {
        setNapPhotoError(`Puedes subir hasta ${MAX_NAP_PHOTOS} fotos de la NAP`)
        return
      }

      const accepted: File[] = []
      let error: string | null = null

      for (const file of files) {
        if (accepted.length >= available) {
          error = `Puedes subir hasta ${MAX_NAP_PHOTOS} fotos de la NAP`
          break
        }

        if (!file.type.startsWith("image/")) {
          error = "Solo se aceptan imágenes (JPG, PNG o WEBP)"
          continue
        }

        if (file.size > MAX_PHOTO_BYTES) {
          error = "Cada imagen no puede superar los 10 MB"
          continue
        }

        accepted.push(file)
      }

      setNapPhotoError(error)

      if (accepted.length > 0) {
        setNapPhotos((current) => [
          ...current,
          ...accepted.map((file) => ({ file, previewUrl: URL.createObjectURL(file) })),
        ])
      }
    },
    [napPhotos],
  )

  const removeNapPhoto = useCallback((index: number) => {
    setNapPhotos((current) => {
      const target = current[index]
      if (target) URL.revokeObjectURL(target.previewUrl)

      return current.filter((_, position) => position !== index)
    })
    setNapPhotoError(null)
  }, [])

  // Suma la cantidad si el material ya estaba en la lista
  const addMaterial = useCallback((material: SelectedMaterial) => {
    setMaterialsUsed((current) => {
      const exists = current.some((item) => item.materialId === material.materialId)

      if (!exists) return [...current, material]

      return current.map((item) =>
        item.materialId === material.materialId
          ? { ...item, quantity: Number((item.quantity + material.quantity).toFixed(2)) }
          : item,
      )
    })
  }, [])

  const removeMaterial = useCallback((materialId: number) => {
    setMaterialsUsed((current) =>
      current.filter((item) => item.materialId !== materialId),
    )
  }, [])

  /**
   * Revisa los pasos anteriores y envía la instalación como `FormData`.
   *
   * Si algún paso quedó incompleto, lleva al usuario hasta él en vez de
   * enviar una petición que el backend rechazaría.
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

    const data = new FormData()

    // Datos del cliente
    data.append("teamId", form.teamId)
    if (form.subscriptionPlanId) {
      data.append("subscriptionPlanId", form.subscriptionPlanId)
    }
    data.append("nameClient", form.nameClient.trim().replace(/\s+/g, " "))
    data.append("identificationClient", form.identificationClient.trim().toUpperCase())
    data.append("emailClient", form.emailClient.trim().toLowerCase())
    data.append("dateOfBirth", form.dateOfBirth)
    data.append("mainPhoneNumber", form.mainPhoneNumber.trim())

    const secondaryPhone = optionalText(form.secondaryPhoneNumber)
    if (secondaryPhone) data.append("secondaryPhoneNumber", secondaryPhone)

    // Programación de la instalación
    data.append("typeOfInstallation", technical.typeOfInstallation)
    data.append("dateOfInstallation", technical.dateOfInstallation)

    // La hora llega como "HH:mm"; se combina con la fecha en formato ISO
    if (technical.hourOfInstallation) {
      const hour = new Date(
        `${technical.dateOfInstallation}T${technical.hourOfInstallation}`,
      )

      if (!Number.isNaN(hour.getTime())) {
        data.append("hourOfInstallation", hour.toISOString())
      }
    }

    // Coordenadas del punto marcado en el mapa
    if (location) {
      data.append("geolocationLatitude", String(location.latitude))
      data.append("geolocationLongitude", String(location.longitude))
    }

    // Dirección de la instalación
    data.append(
      "address",
      JSON.stringify({
        urbanization: optionalText(address.urbanization),
        street: optionalText(address.street),
        houseNumber: optionalText(address.houseNumber),
        addressComplete: address.addressComplete.trim().replace(/\s+/g, " "),
      }),
    )

    // Datos técnicos; `JSON.stringify` descarta los campos vacíos
    data.append(
      "technicalData",
      JSON.stringify({
        feederType: optionalText(technical.feederType),
        bufferType: optionalText(technical.bufferType),
        napPort: optionalText(technical.napPort),
        napCode: optionalText(technical.napCode),
        napValue: optionalText(technical.napValue),
        onuSerial: optionalText(technical.onuSerial),
        receiverValue: optionalText(technical.receiverValue),
        dropStart: technical.dropStart.trim() ? Number(technical.dropStart) : undefined,
        dropEnd: technical.dropEnd.trim() ? Number(technical.dropEnd) : undefined,
      }),
    )

    // Materiales utilizados (el backend espera un arreglo JSON)
    if (materialsUsed.length > 0) {
      data.append(
        "materials",
        JSON.stringify(
          materialsUsed.map((item) => ({
            materialId: item.materialId,
            quantity: item.quantity,
          })),
        ),
      )
    }

    // Foto de la cédula y fotos de la NAP
    if (photo) data.append("identifications", photo)
    napPhotos.forEach((item) => data.append("files", item.file))

    try {
      const response = await installationService.createInstallation(data)

      if (!response?.success) {
        throw new Error("No se pudo crear la instalación")
      }

      return { success: true }
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "No se pudo crear la instalación. Inténtalo de nuevo."

      setSubmitError(message)
      return { success: false, message }
    } finally {
      setIsSubmitting(false)
    }
  }, [
    address,
    canContinue,
    form,
    isAddressValid,
    isTechnicalValid,
    location,
    materialsUsed,
    napPhotos,
    photo,
    technical,
  ])

  return {
    // Navegación
    step,
    currentStep,
    isLastStep,
    isCurrentStepValid,
    goNext,
    goBack,
    goToStep,
    // Formulario del paso 1
    form,
    updateField,
    fieldError,
    canContinue,
    attempted,
    // Dirección (paso 2)
    address,
    updateAddressField,
    addressFieldError,
    isAddressValid,
    location,
    applyLocation,
    clearLocation,
    // Datos técnicos (paso 3)
    technical,
    updateTechnicalField,
    technicalFieldError,
    isTechnicalValid,
    // Foto de la cédula
    photo,
    photoPreview,
    photoError,
    selectPhoto,
    // Archivos y materiales (paso 4)
    napPhotos,
    napPhotoError,
    addNapPhotos,
    removeNapPhoto,
    materialsUsed,
    addMaterial,
    removeMaterial,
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
