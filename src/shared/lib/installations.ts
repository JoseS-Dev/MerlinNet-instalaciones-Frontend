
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
 * `typeOfInstallation`, `dateOfInstallation` y `hourOfInstallation` son datos
 * de la instalación (no del bloque `technicalData`), pero se capturan aquí
 * porque es el paso donde tienen sentido para el técnico.
 */
export interface TechnicalStepForm {
  typeOfInstallation: string
  dateOfInstallation: string
  hourOfInstallation: string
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
  hourOfInstallation: "",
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