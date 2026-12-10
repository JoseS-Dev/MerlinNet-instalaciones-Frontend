import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { EMAIL_REGEX } from "@/shared/validate/registerValidation"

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
    description: "Equipos, red y datos de la instalación.",
  },
  {
    id: "archives",
    label: "Archivos y materiales",
    description: "Fotos de la NAP y materiales utilizados.",
  },
] as const

export type InstallationStepId = (typeof INSTALLATION_STEPS)[number]["id"]

// Límites que valida el backend
const NAME_MIN_LENGTH = 2
const NAME_LIMIT = 100
const EMAIL_LIMIT = 100
const IDENTIFICATION_LIMIT = 20

// La cédula se normaliza a mayúsculas antes de validar
const IDENTIFICATION_REGEX = /^[VEJPG]-?\d{6,10}$/
const PHONE_REGEX = /^\d{10}$/

// El backend acepta imágenes de hasta 10 MB
const MAX_PHOTO_BYTES = 10 * 1024 * 1024

// Fecha de hoy en formato ISO (YYYY-MM-DD). Se calcula una vez para no
// llamar a `Date` durante el render y poder limitar la fecha de nacimiento.
const TODAY_ISO = new Date().toISOString().slice(0, 10)

export interface ClientStepForm {
  subscriptionPlanId: string
  teamId: string
  nameClient: string
  identificationClient: string
  dateOfBirth: string
  mainPhoneNumber: string
  secondaryPhoneNumber: string
  emailClient: string
}

export type ClientStepErrors = Partial<Record<keyof ClientStepForm, string>>

const EMPTY_FORM: ClientStepForm = {
  subscriptionPlanId: "",
  teamId: "",
  nameClient: "",
  identificationClient: "",
  dateOfBirth: "",
  mainPhoneNumber: "",
  secondaryPhoneNumber: "",
  emailClient: "",
}

export interface AddressStepForm {
  urbanization: string
  street: string
  houseNumber: string
  addressComplete: string
}

export type AddressStepErrors = Partial<Record<keyof AddressStepForm, string>>

const EMPTY_ADDRESS: AddressStepForm = {
  urbanization: "",
  street: "",
  houseNumber: "",
  addressComplete: "",
}

/** Coordenadas del punto marcado en el mapa. */
export interface GeoPoint {
  latitude: number
  longitude: number
}

/**
 * Datos que devuelve el mapa al elegir un punto: las coordenadas y, si el
 * geocodificador inverso respondió, los campos de la dirección ya rellenos.
 */
export interface ResolvedAddress extends GeoPoint {
  address?: AddressStepForm
}

// Límites del backend para la dirección
const ADDRESS_COMPLETE_MIN_LENGTH = 5
const ADDRESS_COMPLETE_LIMIT = 300
const ADDRESS_PART_LIMIT = 120
const HOUSE_NUMBER_LIMIT = 60

/**
 * Estado y validación del asistente de instalaciones.
 *
 * Los pasos 1 (cliente y foto) y 2 (dirección con mapa) están
 * implementados; los demás sirven de andamiaje para las siguientes partes.
 */
export function useInstallationWizard() {
  const [step, setStep] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [form, setForm] = useState<ClientStepForm>(EMPTY_FORM)
  const [address, setAddress] = useState<AddressStepForm>(EMPTY_ADDRESS)
  const [location, setLocation] = useState<GeoPoint | null>(null)
  const [attemptedAddress, setAttemptedAddress] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  // URL del objeto que se está previsualizando, para revocarla al cambiar la foto
  const previewUrlRef = useRef<string | null>(null)

  // Libera la URL de la vista previa al desmontar el asistente
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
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
          ? "Debe contener exactamente 10 dígitos"
          : undefined,

      secondaryPhoneNumber:
        secondaryPhone && !PHONE_REGEX.test(secondaryPhone)
          ? "Debe contener exactamente 10 dígitos"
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

  // Validez del paso que se está mostrando
  const isCurrentStepValid = step === 0 ? canContinue : step === 1 ? isAddressValid : true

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

    setStep(step + 1)
  }, [canContinue, isAddressValid, step])

  const goBack = useCallback(() => {
    setStep((current) => Math.max(0, current - 1))
  }, [])

  // Al retroceder a un paso anterior se limpia el aviso de validación
  const goToStep = useCallback((index: number) => {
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
    // Foto de la cédula
    photo,
    photoPreview,
    photoError,
    selectPhoto,
    // Constantes expuestas para el formulario
    limits: {
      nameLimit: NAME_LIMIT,
      emailLimit: EMAIL_LIMIT,
      identificationLimit: IDENTIFICATION_LIMIT,
      maxBirthDate: TODAY_ISO,
      addressCompleteLimit: ADDRESS_COMPLETE_LIMIT,
      addressPartLimit: ADDRESS_PART_LIMIT,
      houseNumberLimit: HOUSE_NUMBER_LIMIT,
    },
  }
}

export type InstallationWizardState = ReturnType<typeof useInstallationWizard>
