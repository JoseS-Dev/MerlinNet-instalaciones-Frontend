import type {
  AddressStepForm,
  ClientStepForm,
} from "@/shared/lib/installations"
import { EMPTY_ADDRESS, EMPTY_FORM, toDateInputValue } from "@/shared/lib/installations"
import type { Address, Client, Sale } from "@/shared/types"

/**
 * Datos de la venta listos para el formulario del paso de plan y fecha.
 *
 * Se usan para precargar el asistente cuando la venta ya existe.
 */
export interface SaleDataForm {
  subscriptionPlanId: string
  dateOfSale: string
}

/**
 * Datos del cliente precargados desde una venta existente.
 *
 * El plan y la cuadrilla no se usan en las ventas: el plan se elige en su
 * propio paso y el técnico se asigna al crear la instalación.
 */
export function initialClientForm(client?: Client | null): ClientStepForm {
  if (!client) return { ...EMPTY_FORM }

  return {
    ...EMPTY_FORM,
    nameClient: client.nameClient ?? "",
    identificationClient: client.identificationClient ?? "",
    dateOfBirth: toDateInputValue(client.dateOfBirth),
    mainPhoneNumber: client.mainPhoneNumber ?? "",
    secondaryPhoneNumber: client.secondaryPhoneNumber ?? "",
    emailClient: client.emailClient ?? "",
  }
}

/** Dirección precargada desde una venta existente. */
export function initialAddressForm(address?: Address | null): AddressStepForm {
  if (!address) return { ...EMPTY_ADDRESS }

  return {
    urbanization: address.urbanization ?? "",
    street: address.street ?? "",
    houseNumber: address.houseNumber ?? "",
    addressComplete: address.addressComplete ?? "",
  }
}

/** Plan y fecha precargados desde una venta existente. */
export function initialSaleData(sale?: Sale | null): SaleDataForm {
  if (!sale) return { subscriptionPlanId: "", dateOfSale: "" }

  return {
    subscriptionPlanId: sale.subscriptionPlanId
      ? String(sale.subscriptionPlanId)
      : "",
    dateOfSale: toDateInputValue(sale.dateOfSale),
  }
}

/** Coordenadas precargadas desde una venta existente. */
export function initialSaleLocation(sale?: Sale | null) {
  if (sale?.geolocationLatitude == null || sale?.geolocationLongitude == null) {
    return null
  }

  const latitude = Number(sale.geolocationLatitude)
  const longitude = Number(sale.geolocationLongitude)

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null

  return { latitude, longitude }
}
