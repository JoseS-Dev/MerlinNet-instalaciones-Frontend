import type {
  AddressStepForm,
  ClientStepForm,
  GeoPoint,
  NapPhoto,
  SelectedMaterial,
  TechnicalStepForm,
} from "@/shared/lib/installations"
import { optionalText } from "@/shared/lib/installations"

export interface BuildInstallationFormDataInput {
  form: ClientStepForm
  address: AddressStepForm
  location: GeoPoint | null
  technical: TechnicalStepForm
  napPhotos: NapPhoto[]
  materialsUsed: SelectedMaterial[]
  photo: File | null
  removeIdentification: boolean
  /** Venta a la que se asocia la instalación. */
  saleId?: number | null
  /** Desvincula la venta que tenía la instalación (solo en edición). */
  removeSale?: boolean
  isEditing: boolean
}

/**
 * Arma el `FormData` que espera el backend para crear (`POST`) o actualizar
 * (`PATCH`) una instalación.
 *
 * El cliente y la dirección viajan anidados como texto JSON (son tablas
 * propias del modelo normalizado) y la foto de la cédula en el campo
 * `identifications`. En edición, los campos opcionales vacíos se envían como
 * `null` (o con su flag `remove*`) para limpiarlos.
 */
export function buildInstallationFormData({
  form,
  address,
  location,
  technical,
  napPhotos,
  materialsUsed,
  photo,
  removeIdentification,
  saleId,
  removeSale,
  isEditing,
}: BuildInstallationFormDataInput): FormData {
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

  // Cliente: se crea o actualiza según su identificación. El backend guarda
  // la foto de la cédula en este mismo registro.
  const secondaryPhone = optionalText(form.secondaryPhoneNumber)

  data.append(
    "client",
    JSON.stringify({
      nameClient: form.nameClient.trim().replace(/\s+/g, " "),
      identificationClient: form.identificationClient.trim().toUpperCase(),
      emailClient: form.emailClient.trim().toLowerCase(),
      dateOfBirth: form.dateOfBirth,
      mainPhoneNumber: form.mainPhoneNumber.trim(),
      ...(secondaryPhone ? { secondaryPhoneNumber: secondaryPhone } : {}),
    }),
  )

  // Venta asociada: el backend reutiliza su cliente y su dirección
  if (saleId) {
    data.append("saleId", String(saleId))
  } else if (removeSale) {
    data.append("removeSale", "true")
  }

  // Programación de la instalación
  data.append("typeOfInstallation", technical.typeOfInstallation)
  data.append("dateOfInstallation", technical.dateOfInstallation)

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

  return data
}
