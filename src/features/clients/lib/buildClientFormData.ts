import { optionalText } from "@/shared/lib/installations"

export interface ClientEditForm {
  nameClient: string
  identificationClient: string
  emailClient: string
  dateOfBirth: string
  mainPhoneNumber: string
  secondaryPhoneNumber: string
}

/**
 * Arma el `FormData` de `PATCH /client/:id` con los datos del cliente y,
 * si se eligió una, la nueva foto de la cédula en el campo `file`.
 */
export function buildClientFormData(
  form: ClientEditForm,
  photo: File | null,
  removeIdentification = false,
): FormData {
  const data = new FormData()
  const secondaryPhone = optionalText(form.secondaryPhoneNumber)

  data.append("nameClient", form.nameClient.trim().replace(/\s+/g, " "))
  data.append("identificationClient", form.identificationClient.trim().toUpperCase())
  data.append("emailClient", form.emailClient.trim().toLowerCase())
  data.append("dateOfBirth", form.dateOfBirth)
  data.append("mainPhoneNumber", form.mainPhoneNumber.trim())

  if (secondaryPhone) {
    data.append("secondaryPhoneNumber", secondaryPhone)
  }

  if (photo) {
    data.append("file", photo)
  } else if (removeIdentification) {
    data.append("removeIdentification", "true")
  }

  return data
}
