import { useEffect, useMemo, useRef, useState } from "react"
import {
  CalendarDays,
  Fingerprint,
  Mail,
  Phone,
  UserRound,
} from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { Modal } from "@/components/ui/Modal"
import { IdentificationUpload } from "@/features/installations/components/IdentificationUpload"
import { useClientIdentificationUrl } from "@/features/seller/hooks/client/useClient"
import {
  EMAIL_LIMIT,
  IDENTIFICATION_LIMIT,
  MAX_PHOTO_BYTES,
  NAME_LIMIT,
  NAME_MIN_LENGTH,
  TODAY_ISO,
} from "@/shared/config/constant"
import { toDateInputValue } from "@/shared/lib/installations"
import {
  EMAIL_REGEX,
  IDENTIFICATION_REGEX,
  PHONE_REGEX,
} from "@/shared/validate/registerValidation"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type { Client } from "@/shared/types"
import { buildClientFormData } from "../lib/buildClientFormData"
import type { ClientEditForm } from "../lib/buildClientFormData"

type ClientEditModalProps = {
  client: Client
  onClose: () => void
  /** Guarda los cambios. Devuelve `true` si se guardaron. */
  onUpdate: (id: number, data: FormData) => Promise<boolean>
  isLoading: boolean
}

const CLIENT_FIELDS: Array<keyof ClientEditForm> = [
  "nameClient",
  "identificationClient",
  "emailClient",
  "dateOfBirth",
  "mainPhoneNumber",
  "secondaryPhoneNumber",
]

function toForm(client: Client): ClientEditForm {
  return {
    nameClient: client.nameClient ?? "",
    identificationClient: client.identificationClient ?? "",
    emailClient: client.emailClient ?? "",
    dateOfBirth: toDateInputValue(client.dateOfBirth),
    mainPhoneNumber: client.mainPhoneNumber ?? "",
    secondaryPhoneNumber: client.secondaryPhoneNumber ?? "",
  }
}

/** Modal para editar los datos del cliente y, si se quiere, su cédula. */
export function ClientEditModal({
  client,
  onClose,
  onUpdate,
  isLoading,
}: ClientEditModalProps) {
  const [form, setForm] = useState<ClientEditForm>(() => toForm(client))
  const [attempted, setAttempted] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [removeIdentification, setRemoveIdentification] = useState(false)
  const previewUrlRef = useRef<string | null>(null)

  const hasSavedPhoto = Boolean(client.urlIdentificationClient)
  const identification = useClientIdentificationUrl(client.id, hasSavedPhoto)

  // Libera la URL local de la vista previa al cerrar el modal
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  const updateField = <K extends keyof ClientEditForm>(
    key: K,
    value: ClientEditForm[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  const errors = useMemo(() => {
    const trimmedName = form.nameClient.trim()
    const identificationValue = form.identificationClient.trim().toUpperCase()
    const email = form.emailClient.trim()
    const mainPhone = form.mainPhoneNumber.trim()
    const secondaryPhone = form.secondaryPhoneNumber.trim()

    return {
      nameClient: !trimmedName
        ? "El nombre del cliente es obligatorio"
        : trimmedName.length < NAME_MIN_LENGTH
          ? `Escribe al menos ${NAME_MIN_LENGTH} caracteres`
          : undefined,
      identificationClient: !identificationValue
        ? "La identificación es obligatoria"
        : !IDENTIFICATION_REGEX.test(identificationValue)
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
    }
  }, [form])

  const isValid = CLIENT_FIELDS.every((key) => !errors[key])

  const fieldError = (key: keyof ClientEditForm) => {
    if (!attempted && !form[key]) return undefined

    return (errors as Partial<Record<keyof ClientEditForm, string>>)[key]
  }

  const handleSelectPhoto = (file: File | null) => {
    setPhotoError(null)

    if (!file) {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = null
      }

      setPhotoPreview(null)

      if (photo) {
        setPhoto(null)
        return
      }

      setRemoveIdentification(hasSavedPhoto)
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
  }

  // Vista previa: el archivo nuevo o la foto guardada mientras no se elimine
  const shownPreview = photo
    ? photoPreview
    : removeIdentification
      ? null
      : (identification.identificationUrl ?? null)

  const handleSave = async () => {
    setAttempted(true)

    if (!isValid) {
      SweetAlert.error(
        "Revisa los datos del cliente",
        "Corrige los campos marcados e inténtalo de nuevo.",
      )
      return
    }

    const data = buildClientFormData(form, photo, removeIdentification)
    const saved = await onUpdate(client.id, data)

    if (saved) onClose()
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Editar cliente"
      description="Modifica los datos personales del cliente y su foto de cédula."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>

          <Button
            onClick={() => void handleSave()}
            isLoading={isLoading}
            loadingLabel="Guardando…"
          >
            Guardar cambios
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6 px-5 py-6 sm:px-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Nombre completo"
            htmlFor="client-edit-name"
            required
            error={fieldError("nameClient")}
            className="sm:col-span-2"
          >
            <Input
              id="client-edit-name"
              value={form.nameClient}
              onChange={(event) => updateField("nameClient", event.target.value)}
              maxLength={NAME_LIMIT}
              placeholder="Por ejemplo: Juan Pérez"
              autoComplete="off"
              disabled={isLoading}
              invalid={Boolean(fieldError("nameClient"))}
              startIcon={<UserRound className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Identificación"
            htmlFor="client-edit-identification"
            required
            error={fieldError("identificationClient")}
          >
            <Input
              id="client-edit-identification"
              value={form.identificationClient}
              onChange={(event) =>
                updateField(
                  "identificationClient",
                  event.target.value.toUpperCase(),
                )
              }
              maxLength={IDENTIFICATION_LIMIT}
              placeholder="V-12345678"
              autoComplete="off"
              disabled={isLoading}
              invalid={Boolean(fieldError("identificationClient"))}
              startIcon={<Fingerprint className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Fecha de nacimiento"
            htmlFor="client-edit-birthdate"
            required
            error={fieldError("dateOfBirth")}
          >
            <Input
              id="client-edit-birthdate"
              type="date"
              value={form.dateOfBirth}
              max={TODAY_ISO}
              onChange={(event) => updateField("dateOfBirth", event.target.value)}
              disabled={isLoading}
              invalid={Boolean(fieldError("dateOfBirth"))}
              startIcon={<CalendarDays className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Correo electrónico"
            htmlFor="client-edit-email"
            required
            error={fieldError("emailClient")}
            className="sm:col-span-2"
          >
            <Input
              id="client-edit-email"
              type="email"
              value={form.emailClient}
              onChange={(event) => updateField("emailClient", event.target.value)}
              maxLength={EMAIL_LIMIT}
              placeholder="cliente@correo.com"
              autoComplete="off"
              disabled={isLoading}
              invalid={Boolean(fieldError("emailClient"))}
              startIcon={<Mail className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Teléfono principal"
            htmlFor="client-edit-phone"
            required
            error={fieldError("mainPhoneNumber")}
          >
            <Input
              id="client-edit-phone"
              value={form.mainPhoneNumber}
              onChange={(event) =>
                updateField("mainPhoneNumber", event.target.value.slice(0, 13))
              }
              placeholder="04144204521"
              autoComplete="off"
              disabled={isLoading}
              invalid={Boolean(fieldError("mainPhoneNumber"))}
              startIcon={<Phone className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Teléfono secundario (opcional)"
            htmlFor="client-edit-secondary-phone"
            error={fieldError("secondaryPhoneNumber")}
          >
            <Input
              id="client-edit-secondary-phone"
              value={form.secondaryPhoneNumber}
              onChange={(event) =>
                updateField(
                  "secondaryPhoneNumber",
                  event.target.value.slice(0, 13),
                )
              }
              placeholder="4249876543"
              autoComplete="off"
              disabled={isLoading}
              invalid={Boolean(fieldError("secondaryPhoneNumber"))}
              startIcon={<Phone className="size-4" strokeWidth={1.75} />}
            />
          </Field>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-display text-base font-semibold text-merlin-ink">
            Foto de la cédula
          </h3>
          <p className="text-sm text-merlin-muted">
            Si no eliges una foto nueva, se conserva la actual.
          </p>

          <IdentificationUpload
            file={photo}
            previewUrl={shownPreview}
            error={photoError ?? undefined}
            onSelect={handleSelectPhoto}
          />
        </div>
      </div>
    </Modal>
  )
}
