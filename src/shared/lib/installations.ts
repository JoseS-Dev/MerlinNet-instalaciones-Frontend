import type { Installation } from "@/shared/types"
import { resolveAssetUrl } from "@/shared/lib/function"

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

export const EMPTY_FORM: ClientStepForm = {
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

export const EMPTY_ADDRESS: AddressStepForm = {
  urbanization: "",
  street: "",
  houseNumber: "",
  addressComplete: "",
}

/**
 * Campos del paso de datos técnicos.
 *
 * `typeOfInstallation` y `dateOfInstallation` son datos de la instalación
 * (no del bloque `technicalData`), pero se capturan aquí porque es el paso
 * donde tienen sentido para el técnico.
 */
export interface TechnicalStepForm {
  typeOfInstallation: string
  dateOfInstallation: string
  feederType: string
  bufferType: string
  napCode: string
  napPort: string
  napValue: string
  onuSerial: string
  receiverValue: string
  dropStart: string
  dropEnd: string
}

export type TechnicalStepErrors = Partial<Record<keyof TechnicalStepForm, string>>

export const EMPTY_TECHNICAL: TechnicalStepForm = {
  typeOfInstallation: "",
  dateOfInstallation: "",
  feederType: "",
  bufferType: "",
  napCode: "",
  napPort: "",
  napValue: "",
  onuSerial: "",
  receiverValue: "",
  dropStart: "",
  dropEnd: "",
}

/** Coordenadas del punto marcado en el mapa. */
export interface GeoPoint {
  latitude: number
  longitude: number
}

/**
 * Foto de la NAP lista para mostrarse.
 *
 * `file` solo existe para las fotos nuevas; las que ya están guardadas en el
 * backend se representan con `existingUrl` y su URL de vista previa.
 */
export interface NapPhoto {
  file?: File
  previewUrl: string
  name: string
  /** Ruta relativa de una foto ya guardada (solo en edición). */
  existingUrl?: string
  /** Posición de la foto en `technicalData.urlsArchives` (solo en edición). */
  sourceIndex?: number
}

/** Material elegido para la instalación, con lo necesario para mostrarlo. */
export interface SelectedMaterial {
  materialId: number
  name: string
  unit: string
  quantity: number
}

/**
 * Datos que devuelve el mapa al elegir un punto: las coordenadas y, si el
 * geocodificador inverso respondió, los campos de la dirección ya rellenos.
 */
export interface ResolvedAddress extends GeoPoint {
  address?: AddressStepForm
}

/** Devuelve `undefined` para los textos vacíos, para no enviarlos al backend. */
export function optionalText(value: string) {
  const trimmed = value.trim()
  return trimmed ? trimmed : undefined
}

/** Valor para un `<input type="date">` a partir de una fecha ISO. */
export function toDateInputValue(value?: string | null) {
  if (!value) return ""

  // Se corta la fecha en UTC para no desplazarla de día por la zona horaria
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value)
  return match?.[1] ?? ""
}

/** Nombre legible de una foto guardada a partir de su ruta. */
export function archiveName(url: string) {
  const clean = url.split("?")[0] ?? ""
  return clean.split("/").pop() || "Foto NAP"
}

/** Datos del cliente precargados desde una instalación existente. */
export function initialForm(installation?: Installation | null): ClientStepForm {
  if (!installation) return EMPTY_FORM

  const client = installation.client

  return {
    subscriptionPlanId: installation.subscriptionPlanId
      ? String(installation.subscriptionPlanId)
      : "",
    teamId: installation.teamId ? String(installation.teamId) : "",
    nameClient: client?.nameClient ?? "",
    identificationClient: client?.identificationClient ?? "",
    dateOfBirth: toDateInputValue(client?.dateOfBirth),
    mainPhoneNumber: client?.mainPhoneNumber ?? "",
    secondaryPhoneNumber: client?.secondaryPhoneNumber ?? "",
    emailClient: client?.emailClient ?? "",
  }
}

/** Dirección precargada desde una instalación existente. */
export function initialAddress(installation?: Installation | null): AddressStepForm {
  if (!installation?.address) return EMPTY_ADDRESS

  return {
    urbanization: installation.address.urbanization ?? "",
    street: installation.address.street ?? "",
    houseNumber: installation.address.houseNumber ?? "",
    addressComplete: installation.address.addressComplete,
  }
}

/** Datos técnicos precargados desde una instalación existente. */
export function initialTechnical(installation?: Installation | null): TechnicalStepForm {
  if (!installation) return EMPTY_TECHNICAL

  const data = installation.technicalData

  return {
    typeOfInstallation: installation.typeOfInstallation,
    dateOfInstallation: toDateInputValue(installation.dateOfInstallation),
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
export function initialLocation(installation?: Installation | null): GeoPoint | null {
  if (!installation?.geolocationLatitude || !installation?.geolocationLongitude) {
    return null
  }

  const latitude = Number(installation.geolocationLatitude)
  const longitude = Number(installation.geolocationLongitude)

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null

  return { latitude, longitude }
}

/**
 * Fotos de la NAP que ya están guardadas en el backend.
 *
 * `resolvedUrls` trae las URLs ya resueltas por el backend (firmadas en S3 o
 * públicas en disco) y mantiene el mismo orden que `urlsArchives`.
 */
export function initialNapPhotos(
  installation?: Installation | null,
  resolvedUrls?: Array<string | null>,
): NapPhoto[] {
  const urls = installation?.technicalData?.urlsArchives ?? []

  return urls
    .map((url, index) => ({ url, index }))
    .filter(({ url }) => Boolean(url?.trim()))
    .map(({ url, index }) => ({
      previewUrl: resolvedUrls?.[index] ?? resolveAssetUrl(url),
      name: archiveName(url),
      existingUrl: url,
      sourceIndex: index,
    }))
}

/** Materiales ya usados en la instalación. */
export function initialMaterials(installation?: Installation | null): SelectedMaterial[] {
  const items = installation?.installationMaterials ?? []

  return items.map((item) => ({
    materialId: item.materialId,
    name: item.material?.name ?? `Material ${item.materialId}`,
    unit: item.material?.unit ?? "",
    quantity: item.quantity,
  }))
}