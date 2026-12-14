import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { InstallationService } from "@/features/technical/api/installations/installation/installation.api"
import { ApiError } from "@/shared/lib/error"
import { resolveAssetUrl, validateDrop } from "@/shared/lib/function"
import { IDENTIFICATION_REGEX, PHONE_REGEX, EMAIL_REGEX } from "@/shared/validate/registerValidation"
import type { Installation } from "@/shared/types"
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

/** Valor para un `<input type="date">` a partir de una fecha ISO. */
function toDateInputValue(value?: string | null) {
  if (!value) return ""

  // Se corta la fecha en UTC para no desplazarla de día por la zona horaria
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value)
  return match?.[1] ?? ""
}

/** Valor para un `<input type="time">` a partir de una fecha ISO. */
function toTimeInputValue(value?: string | null) {
  if (!value) return ""

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""

  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")
  return `${hours}:${minutes}`
}

/** Nombre legible de una foto guardada a partir de su ruta. */
function archiveName(url: string) {
  const clean = url.split("?")[0] ?? ""
  return clean.split("/").pop() || "Foto NAP"
}

/** Datos del cliente precargados desde una instalación existente. */
function initialForm(installation?: Installation | null): ClientStepForm {
  if (!installation) return EMPTY_FORM

  return {
    subscriptionPlanId: installation.subscriptionPlanId
      ? String(installation.subscriptionPlanId)
      : "",
    teamId: String(installation.teamId),
    nameClient: installation.nameClient,
    identificationClient: installation.identificationClient,
    dateOfBirth: toDateInputValue(installation.dateOfBirth),
    mainPhoneNumber: installation.mainPhoneNumber,
    secondaryPhoneNumber: installation.secondaryPhoneNumber ?? "",
    emailClient: installation.emailClient,
  }
}

/** Dirección precargada desde una instalación existente. */
function initialAddress(installation?: Installation | null): AddressStepForm {
  if (!installation?.address) return EMPTY_ADDRESS

  return {
    urbanization: installation.address.urbanization ?? "",
    street: installation.address.street ?? "",
    houseNumber: installation.address.houseNumber ?? "",
    addressComplete: installation.address.addressComplete,
  }
}

/** Datos técnicos precargados desde una instalación existente. */
function initialTechnical(installation?: Installation | null): TechnicalStepForm {
  if (!installation) return EMPTY_TECHNICAL

  const data = installation.technicalData

  return {
    typeOfInstallation: installation.typeOfInstallation,
    dateOfInstallation: toDateInputValue(installation.dateOfInstallation),
    hourOfInstallation: toTimeInputValue(installation.hourOfInstallation),
    feederType: data?.feederType ?? "",
    bufferType: data?.bufferType ?? "",
    napCode: data?.napCode ?? "",
    napPort: data?.napPort ?? "",
    napValue: data?.napValue ?? "",
    onuSerial: data?.onuSerial ?? "",
    receiverValue: data?.receiverValue ?? "",
    dropStart:
      data?.dropStart !== undefined && data?.dropStart !== null
        ? String(data.dropStart)
        : "",
    dropEnd:
      data?.dropEnd !== undefined && data?.dropEnd !== null
        ? String(data.dropEnd)
        : "",
  }
}

/** Coordenadas precargadas desde una instalación existente. */
function initialLocation(installation?: Installation | null): GeoPoint | null {
  if (!installation?.geolocationLatitude || !installation?.geolocationLongitude) {
    return null
  }

  const latitude = Number(installation.geolocationLatitude)
  const longitude = Number(installation.geolocationLongitude)

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null

  return { latitude, longitude }
}

/** Fotos de la NAP que ya están guardadas en el backend. */
function initialNapPhotos(installation?: Installation | null): NapPhoto[] {
  const urls = installation?.technicalData?.urlsArchives ?? []

  return urls.filter(Boolean).map((url) => ({
    previewUrl: resolveAssetUrl(url),
    name: archiveName(url),
    existingUrl: url,
  }))
}

/** Materiales ya usados en la instalación. */
function initialMaterials(installation?: Installation | null): SelectedMaterial[] {
  const items = installation?.installationMaterials ?? []

  return items.map((item) => ({
    materialId: item.materialId,
    name: item.material?.name ?? `Material ${item.materialId}`,
    unit: item.material?.unit ?? "",
    quantity: item.quantity,
  }))
}

interface InstallationWizardOptions {
  /** Instalación existente. Cuando se envía, el asistente trabaja en modo edición. */
  installation?: Installation | null
}

/**
 * Estado y validación del asistente de instalaciones.
 *
 * Los pasos 1 (cliente y foto), 2 (dirección con mapa), 3 (datos técnicos) y
 * 4 (archivos y materiales) están implementados. Si recibe una instalación,
 * precarga sus datos y guarda los cambios con `PATCH /installation/:id`.
 */
export function useInstallationWizard({
  installation,
}: InstallationWizardOptions = {}) {
  const isEditing = Boolean(installation)
  const [step, setStep] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [form, setForm] = useState<ClientStepForm>(() => initialForm(installation))
  const [address, setAddress] = useState<AddressStepForm>(() =>
    initialAddress(installation),
  )
  const [location, setLocation] = useState<GeoPoint | null>(() =>
    initialLocation(installation),
  )
  const [attemptedAddress, setAttemptedAddress] = useState(false)
  const [technical, setTechnical] = useState<TechnicalStepForm>(() =>
    initialTechnical(installation),
  )
  const [attemptedTechnical, setAttemptedTechnical] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  // Ruta de la cédula que ya existe; se conserva si no se reemplaza ni se quita
  const [existingIdentificationUrl, setExistingIdentificationUrl] = useState<
    string | null
  >(installation?.urlIdentificationClient ?? null)
  const [removeIdentification, setRemoveIdentification] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string | null>(() =>
    installation?.urlIdentificationClient
      ? resolveAssetUrl(installation.urlIdentificationClient)
      : null,
  )
  const [photoError, setPhotoError] = useState<string | null>(null)
  // Fotos de la NAP y materiales usados (paso 4)
  const [napPhotos, setNapPhotos] = useState<NapPhoto[]>(() =>
    initialNapPhotos(installation),
  )
  const [napPhotoError, setNapPhotoError] = useState<string | null>(null)
  const [materialsUsed, setMaterialsUsed] = useState<SelectedMaterial[]>(() =>
    initialMaterials(installation),
  )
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
      napPhotosRef.current.forEach((photo) => {
        if (photo.file) URL.revokeObjectURL(photo.previewUrl)
      })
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
  const selectPhoto = useCallback(
    (file: File | null) => {
      setPhotoError(null)

      // Quitar: primero se descarta la foto nueva y se vuelve a la guardada;
      // si no hay foto nueva, se marca la existente para eliminarla al guardar
      if (!file) {
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current)
          previewUrlRef.current = null
        }

        if (photo) {
          setPhoto(null)
          setPhotoPreview(
            existingIdentificationUrl
              ? resolveAssetUrl(existingIdentificationUrl)
              : null,
          )
          return
        }

        setExistingIdentificationUrl(null)
        setPhotoPreview(null)
        setRemoveIdentification(Boolean(installation?.urlIdentificationClient))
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

      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)

      const previewUrl = URL.createObjectURL(file)
      previewUrlRef.current = previewUrl
      setPhotoPreview(previewUrl)
      setPhoto(file)
      setRemoveIdentification(false)
    },
    [existingIdentificationUrl, installation?.urlIdentificationClient, photo],
  )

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
          ...accepted.map((file) => ({
            file,
            previewUrl: URL.createObjectURL(file),
            name: file.name,
          })),
        ])
      }
    },
    [napPhotos],
  )

  const removeNapPhoto = useCallback((index: number) => {
    setNapPhotos((current) => {
      const target = current[index]
      // Solo las fotos nuevas tienen una URL de objeto que liberar
      if (target?.file) URL.revokeObjectURL(target.previewUrl)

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

    const data = new FormData()
    // En edición, los campos opcionales vacíos se envían como null para limpiarlos
    const editableText = (value: string) => {
      const trimmed = value.trim()
      if (trimmed) return trimmed
      return isEditing ? null : undefined
    }

    // Datos del cliente
    data.append("teamId", form.teamId)
    if (form.subscriptionPlanId) {
      data.append("subscriptionPlanId", form.subscriptionPlanId)
    } else if (isEditing) {
      data.append("removeSubscriptionPlan", "true")
    }
    data.append("nameClient", form.nameClient.trim().replace(/\s+/g, " "))
    data.append("identificationClient", form.identificationClient.trim().toUpperCase())
    data.append("emailClient", form.emailClient.trim().toLowerCase())
    data.append("dateOfBirth", form.dateOfBirth)
    data.append("mainPhoneNumber", form.mainPhoneNumber.trim())

    const secondaryPhone = optionalText(form.secondaryPhoneNumber)
    if (secondaryPhone) {
      data.append("secondaryPhoneNumber", secondaryPhone)
    } else if (isEditing) {
      data.append("removeSecondaryPhoneNumber", "true")
    }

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
    } else if (isEditing) {
      data.append("removeHourOfInstallation", "true")
    }

    // Coordenadas del punto marcado en el mapa
    if (location) {
      data.append("geolocationLatitude", String(location.latitude))
      data.append("geolocationLongitude", String(location.longitude))
    } else if (isEditing) {
      data.append("removeGeolocation", "true")
    }

    // Dirección de la instalación
    data.append(
      "address",
      JSON.stringify({
        urbanization: editableText(address.urbanization),
        street: editableText(address.street),
        houseNumber: editableText(address.houseNumber),
        addressComplete: address.addressComplete.trim().replace(/\s+/g, " "),
      }),
    )

    // Rutas de las fotos de la NAP que ya existían y se conservan. En edición
    // `urlsArchives` reemplaza la lista; las fotos nuevas se añaden aparte.
    const keptNapUrls = napPhotos
      .map((item) => item.existingUrl)
      .filter((url): url is string => Boolean(url))

    data.append(
      "technicalData",
      JSON.stringify({
        feederType: editableText(technical.feederType),
        bufferType: editableText(technical.bufferType),
        napPort: editableText(technical.napPort),
        napCode: editableText(technical.napCode),
        napValue: editableText(technical.napValue),
        onuSerial: editableText(technical.onuSerial),
        receiverValue: editableText(technical.receiverValue),
        dropStart: technical.dropStart.trim()
          ? Number(technical.dropStart)
          : isEditing
            ? null
            : undefined,
        dropEnd: technical.dropEnd.trim()
          ? Number(technical.dropEnd)
          : isEditing
            ? null
            : undefined,
        ...(isEditing ? { urlsArchives: keptNapUrls } : {}),
      }),
    )

    // Materiales utilizados (el backend espera un arreglo JSON). En edición se
    // envía siempre para reemplazar la lista actual, incluso si queda vacía.
    if (isEditing || materialsUsed.length > 0) {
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

    // Foto de la cédula: se reemplaza con el archivo nuevo o se marca para borrar
    if (photo) {
      data.append("identifications", photo)
    } else if (isEditing && removeIdentification) {
      data.append("removeIdentification", "true")
    }

    // Fotos nuevas de la NAP; las existentes conservadas van en urlsArchives
    napPhotos.forEach((item) => {
      if (item.file) data.append("files", item.file)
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
    address,
    canContinue,
    form,
    installation,
    isAddressValid,
    isEditing,
    isTechnicalValid,
    location,
    materialsUsed,
    napPhotos,
    photo,
    removeIdentification,
    technical,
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
