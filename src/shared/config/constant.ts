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