import { env } from './validation/env'

export const API_URL = env.apiUrl
export const WS_URL = env.wsUrl
export const UPLOADS_URL = env.uploadsUrl
export const TICKETS_URL = env.ticketsUrl
export const SUPPORT_NUMBER = env.supportNumber
export const SUPPORT_EMAIL = env.supportEmail
export const INSTAGRAM_URL = env.instagramUrl
export const MAIN_SITE_URL = env.mainSiteUrl
export const PAYMENT_URL = env.paymentUrl
export const ADDRESS_URL = env.addressUrl
export const WHATSAPP_URL = env.whatsappUrl

// Límites de contraseña: los valida el backend en ResetPasswordDto (MinLength 8, MaxLength 20)
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 20;

// Limites del backend para el formulario wizard de instalación. Se usan para validar los campos antes de enviar al backend.
// Límites del backend para la dirección
export const ADDRESS_COMPLETE_MIN_LENGTH = 5
export const ADDRESS_COMPLETE_LIMIT = 300
export const ADDRESS_PART_LIMIT = 120
export const HOUSE_NUMBER_LIMIT = 60

// Límites del backend para los datos técnicos
export const FEEDER_LIMIT = 80
export const BUFFER_LIMIT = 80
export const NAP_PORT_LIMIT = 20
export const NAP_CODE_LIMIT = 50
export const NAP_VALUE_LIMIT = 30
export const ONU_SERIAL_LIMIT = 60
export const RECEIVER_VALUE_LIMIT = 30
export const DROP_LIMIT = 1_000_000

// Límites que valida el backend
export const NAME_MIN_LENGTH = 2
export const NAME_LIMIT = 100
export const EMAIL_LIMIT = 100
export const IDENTIFICATION_LIMIT = 20


export const MAX_PHOTO_BYTES = 10 * 1024 * 1024
export const MAX_NAP_PHOTOS = 6
export const TODAY_ISO = new Date().toISOString().slice(0, 10)