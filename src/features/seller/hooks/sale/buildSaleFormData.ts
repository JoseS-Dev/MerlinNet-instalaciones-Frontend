import type {
  AddressStepForm,
  ClientStepForm,
  GeoPoint,
} from "@/shared/lib/installations"
import { optionalText } from "@/shared/lib/installations"
import type { SaleDataForm } from "./useSaleDataStep"

export interface BuildSaleFormDataInput {
  /** Datos personales del cliente. */
  form: ClientStepForm
  /** Dirección donde se prestará el servicio. */
  address: AddressStepForm
  /** Punto marcado en el mapa. */
  location: GeoPoint | null
  /** Plan y fecha de la venta. */
  sale: SaleDataForm
  /** Foto de la cédula del cliente. */
  photo: File | null
  /** Vendedor al que se le asigna la venta. Solo se envía al crear. */
  sellerId?: number
  /** Marca la foto de la cédula para eliminarla (solo en actualización). */
  removeIdentification?: boolean
  /** `true` arma el cuerpo de `PATCH /sale/:id`; `false`, el de `POST /sale`. */
  isEditing?: boolean
}

/**
 * Arma el `FormData` que espera `POST /sale` (creación) o `PATCH /sale/:id`
 * (actualización).
 *
 * El backend recibe el cliente y la dirección anidados como texto JSON
 * (`multipart/form-data`), y la foto de la cédula en el campo `file`. En
 * actualización no se envía el vendedor: la venta conserva el suyo.
 */
export function buildSaleFormData({
  form,
  address,
  location,
  sale,
  photo,
  sellerId,
  removeIdentification = false,
  isEditing = false,
}: BuildSaleFormDataInput): FormData {
  const data = new FormData()

  // Datos de la venta
  data.append("subscriptionPlanId", sale.subscriptionPlanId)
  data.append("dateOfSale", sale.dateOfSale)

  if (!isEditing) {
    data.append("sellerId", String(sellerId))
  }

  // Cliente: se crea o actualiza según su identificación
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

  // Dirección de la venta
  data.append(
    "address",
    JSON.stringify({
      urbanization: optionalText(address.urbanization),
      street: optionalText(address.street),
      houseNumber: optionalText(address.houseNumber),
      addressComplete: address.addressComplete.trim().replace(/\s+/g, " "),
    }),
  )

  // Coordenadas del punto marcado en el mapa
  if (location) {
    data.append("geolocationLatitude", String(location.latitude))
    data.append("geolocationLongitude", String(location.longitude))
  }

  // Foto de la cédula: el backend guarda la clave y la asigna al cliente
  if (photo) {
    data.append("file", photo)
  } else if (isEditing && removeIdentification) {
    data.append("removeIdentification", "true")
  }

  return data
}
