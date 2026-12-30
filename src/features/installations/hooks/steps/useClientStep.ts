import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { resolveAssetUrl } from "@/shared/lib/function"
import { IDENTIFICATION_REGEX, PHONE_REGEX, EMAIL_REGEX } from "@/shared/validate/registerValidation"
import type { Client, Installation } from "@/shared/types"
import type { ClientStepErrors, ClientStepForm } from "@/shared/lib/installations"
import { initialForm } from "@/shared/lib/installations"
import { initialClientForm } from "@/shared/lib/sales"
import { NAME_MIN_LENGTH, TODAY_ISO, MAX_PHOTO_BYTES } from "@/shared/config/constant"

interface ClientStepOptions {
  /** Instalación existente. Cuando se envía, el asistente trabaja en modo edición. */
  installation?: Installation | null
  client?: Client | null
  /** URL ya resuelta de la foto de identificación (S3 firmada o disco). */
  identificationUrl?: string | null
  requireTeam?: boolean
}

/**
 * Estado y validación del paso 1: datos del cliente, plan, cuadrilla y foto
 * de la cédula.
 */
export function useClientStep({
  installation,
  client,
  identificationUrl,
  requireTeam = true,
}: ClientStepOptions = {}) {
  const [form, setForm] = useState<ClientStepForm>(() =>
    installation ? initialForm(installation) : initialClientForm(client),
  )
  const [attempted, setAttempted] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [removeIdentification, setRemoveIdentification] = useState(false)
  // URL de la vista previa de la cédula ya guardada: la que resuelve el
  // backend (S3 firmada o disco) y, como respaldo, la ruta pública del storage
  const savedIdentificationUrl =
    identificationUrl ??
    (installation?.client?.urlIdentificationClient
      ? resolveAssetUrl(installation.client.urlIdentificationClient)
      : client?.urlIdentificationClient
        ? resolveAssetUrl(client.urlIdentificationClient)
        : null)
  // Vista previa del archivo local recién elegido
  const [localPreview, setLocalPreview] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  // URL del objeto que se está previsualizando, para revocarla al cambiar la foto
  const previewUrlRef = useRef<string | null>(null)

  // Vista previa de la cédula: el archivo local si se acaba de elegir o la
  // foto guardada mientras no se haya marcado para eliminar
  const photoPreview = photo
    ? localPreview
    : removeIdentification
      ? null
      : savedIdentificationUrl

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

      teamId: requireTeam
        ? form.teamId
          ? undefined
          : "Selecciona la cuadrilla que realiza la instalación"
        : undefined,
    }
  }, [form, requireTeam])

  const canContinue = useMemo(
    () => Object.values(errors).every((error) => !error),
    [errors],
  )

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

        setLocalPreview(null)

        if (photo) {
          setPhoto(null)
          return
        }

        setRemoveIdentification(
          Boolean(
            installation?.client?.urlIdentificationClient ??
              client?.urlIdentificationClient,
          ),
        )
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
      setLocalPreview(previewUrl)
      setPhoto(file)
      setRemoveIdentification(false)
    },
    [
      installation?.client?.urlIdentificationClient,
      client?.urlIdentificationClient,
      photo,
    ],
  )

  return {
    form,
    updateField,
    canContinue,
    attempted,
    setAttempted,
    fieldError,
    photo,
    photoPreview,
    photoError,
    selectPhoto,
    removeIdentification,
  }
}
