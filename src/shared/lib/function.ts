import { UserRole } from "../config/enum"
import { API_URL, UPLOADS_URL } from "../config/constant"
import {
  dispatchUnauthorized,
  getAccessToken,
  refreshSession
} from "@/shared/lib/session-client";
import { ApiError } from "./error";
import { DROP_REGEX } from "../validate/registerValidation";
import { PASSWORD_MIN_LENGTH, DROP_LIMIT } from "../config/constant";
import type { PasswordStrength } from "@/shared/config/common"
import type { User } from "../types";
import type { AddressStepForm } from "./installations";

interface FetchOptions extends RequestInit {
  timeout?: number;
  retries?: number;
}

const AUTH_EXCLUDED_ENDPOINTS = [
  "/sessions/refresh",
  "/sessions/login",
]


// Función para obtener hacer una pertición con token
export async function fetchWithToken(endpoint: string, options: FetchOptions = {}, canRetryAuth: boolean = true) {
    const token = getAccessToken();
    const headers = new Headers(options.headers || {});
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }
    if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
    }
    const method = (options.method || 'GET').toUpperCase();
    const timeout = options.timeout || 15000;
    const isGet = method === 'GET';
    const maxRetries = isGet ? (options.retries ?? 1) : 0;
    const isAuthEndpoint = AUTH_EXCLUDED_ENDPOINTS.some((path) => endpoint.startsWith(path));

    let attempt = 0;

    while (attempt <= maxRetries) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        // Si el usuario pasó un signal externo, sincronizamos su aborto
        if (options.signal) {
            options.signal.addEventListener('abort', () => controller.abort());
        }
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers,
                signal: controller.signal,
                credentials: 'include',
            });

            clearTimeout(timeoutId);

            if (response.status === 401) {
                const errorData = await response.json().catch(() => ({}));

                // El backend rota el refresh token: se renueva una sola vez y se reintenta
                if (canRetryAuth && !isAuthEndpoint) {
                    const refreshed = await refreshSession();
                    if (refreshed) return fetchWithToken(endpoint, options, false);
                    throw new ApiError(401, 'UNAUTHORIZED', 'Tu sesión expiró. Vuelve a iniciar sesión.');
                }

                if (!isAuthEndpoint) {
                    dispatchUnauthorized();
                }

                throw new ApiError(
                    401,
                    errorData.code || 'UNAUTHORIZED',
                    isAuthEndpoint
                        ? errorData.message || 'Credenciales inválidas'
                        : 'La sesión ha expirado'
                );
            }
            // Manejo de otros errores HTTP
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new ApiError(
                    response.status,
                    errorData.code || 'HTTP_ERROR',
                    errorData.message || `Error HTTP: ${response.status}`
                );
            }
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            }
            return response;

        } catch (error: any) {
            clearTimeout(timeoutId);

            if (error instanceof ApiError) {
                throw error;
            }
            const isNetworkOrTimeout = error.name === 'AbortError' || error instanceof TypeError;
            if (isGet && isNetworkOrTimeout && attempt < maxRetries) {
                attempt++;
                await new Promise((res) => setTimeout(res, 1000 * attempt)); // Backoff corto: 1s, 2s...
                continue;
            }

            if (error.name === 'AbortError') {
                throw new ApiError(408, 'REQUEST_TIMEOUT', 'La solicitud ha excedido el tiempo límite');
            }

            throw new ApiError(
                500,
                'NETWORK_ERROR',
                error.message || 'Error de red al conectar con el servidor'
            );
        }
    }
}

// Ruta de inicio de cada rol
const HOME_PATHS: Record<UserRole, string> = {
  [UserRole.Administrador]: '/admin/inicio',
  [UserRole.Tecnico]: '/technical/inicio',
  [UserRole.Vendedor]: '/seller/inicio',
}

export const ROLE_LABEL: Record<UserRole, string> = {
  [UserRole.Administrador]: "Administrador",
  [UserRole.Tecnico]: "Técnico",
  [UserRole.Vendedor]: "Vendedor",
}

// Prefijos de rutas válidas por rol para no redirigir a un aréa ajena
const ROLES_ROUTE_PREFIXES: Record<UserRole, string[]> = {
  [UserRole.Administrador]: ['/admin'],
  [UserRole.Tecnico]: ['/technical'],
  [UserRole.Vendedor]: ['/seller'],
}

// Un solo formateador reutilizado en cada render
const DATE_FORMATTER = new Intl.DateTimeFormat("es-VE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
})

// Áreas que exigen sesión: si la ruta no empieza por uno de estos prefijos es pública
const PROTECTED_ROUTE_PREFIXES = ["/admin", "/technical", "/seller"]

// Indica si la ruta actual pertenece a un área protegida
export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

// Resuelve la ruta de destino validando que pertenezca al área del rol
export function getHomePath(role: UserRole, from: string | null): string {
    const home = HOME_PATHS[role] ?? '/inicio';

    if (!from || !from.startsWith('/')) return home;

    // Solo se respeta la ruta si pertenece al área del rol; así no se cae en
    // una ruta protegida de otro rol que terminaría devolviendo al login
    const prefixes = ROLES_ROUTE_PREFIXES[role] ?? [];
    const isAllowed = prefixes.some(
        (prefix) => from === prefix || from.startsWith(`${prefix}/`),
    );

    return isAllowed ? from : home;
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours()

  if (hour < 12) return "Buenos días"
  if (hour < 19) return "Buenas tardes"
  return "Buenas noches"
}

// Convierte la ruta relativa que devuelve el backend (`/uploads/...`)
// en una URL absoluta servida por la API
export function resolveAssetUrl(path: string): string {
  if (!path) return ""

  if (/^https?:\/\//i.test(path)) return path

  const normalized = path.startsWith("/") ? path : `/${path}`

  return `${UPLOADS_URL.replace(/\/$/, "")}${normalized}`
}

/**
 * Normaliza la URL de un archivo servido por el backend.
 *
 * Las URLs firmadas de S3 ya son absolutas; en modo disco el backend devuelve
 * la ruta pública del servidor, que hay que apuntar al origen de la API.
 */
export function resolveApiAssetUrl(url: string): string {
  if (!url) return ""

  if (/^https?:\/\//i.test(url)) return url

  const normalized = url.startsWith("/") ? url : `/${url}`
  const origin = /^https?:\/\//i.test(API_URL) ? new URL(API_URL).origin : ""

  return `${origin}${normalized}`
}

export function formatDate(date = new Date()): string {
  const formatted = DATE_FORMATTER.format(date)

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

// Fecha corta usada en las tarjetas (p. ej. "15 ene 2026")
export function formatFullDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-VE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

// Fecha de calendario sin desplazamiento por zona horaria (fechas guardadas a medianoche UTC)
export function formatCalendarDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-VE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

// Precio de una suscripción con el formato de moneda local (p. ej. "$49,99")
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

// Etiqueta corta del ciclo de cobro (p. ej. "/mes")
export function formatBillingPeriod(days: number): string {
  if (days % 365 === 0) return "/año"
  if (days % 90 === 0) return "/trimestre"
  if (days % 30 === 0) return "/mes"
  return `/${days} días`
}

// Nombre del ciclo de cobro para las insignias de la carta
export function getBillingCycleLabel(days: number): string {
  if (days % 365 === 0) return "Anual"
  if (days % 90 === 0) return "Trimestral"
  if (days % 30 === 0) return "Mensual"
  return `${days} días`
}

// Fecha relativa para rastrear cuándo se creó un registro
export function formatRelativeDate(iso: string) {
  const date = new Date(iso)
  const startOfDay = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  const diffDays = Math.round(
    (startOfDay(new Date()) - startOfDay(date)) / 86400000,
  )

  if (diffDays === 0) return "Hoy"
  if (diffDays === 1) return "Ayer"
  if (diffDays > 1 && diffDays < 30) return `Hace ${diffDays} días`

  return formatFullDate(iso)
}



export function getPasswordStrength(password: string): PasswordStrength {
    if (!password) return 0;

    let score = 0;

    if (password.length >= PASSWORD_MIN_LENGTH) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return Math.min(score, 4) as PasswordStrength;
}

// Ruta pública donde se valida el código antes del registro interno
export const INVITATION_VALIDATE_PATH = "/validar-invitacion"

// Origen de la app: se lee una sola vez al cargar el módulo
const APP_ORIGIN = typeof window === "undefined" ? "" : window.location.origin

// Enlace que se comparte con la persona invitada (el código viaja en la URL)
export function buildInvitationLink(code: string) {
  return `${APP_ORIGIN}${INVITATION_VALIDATE_PATH}?code=${encodeURIComponent(code)}`
}

// Prefijo fijo de los códigos de invitación (formato MLN-XXXX-XXXX)
export const INVITATION_CODE_PREFIX = "MLN"

// Cantidad de caracteres editables del código (sin contar el prefijo)
export const INVITATION_CODE_LENGTH = 8

// Extrae los caracteres editables de un código escrito o pegado (quita prefijo y guiones)
export function extractInvitationCodeChars(value: string) {
  const clean = value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
  const withoutPrefix = clean.startsWith(INVITATION_CODE_PREFIX)
    ? clean.slice(INVITATION_CODE_PREFIX.length)
    : clean

  return withoutPrefix.slice(0, INVITATION_CODE_LENGTH).split("")
}

// Compone el código completo que espera el backend (MLN-XXXX-XXXX)
export function buildInvitationCode(chars: string) {
  const clean = chars.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
  return `${INVITATION_CODE_PREFIX}-${clean.slice(0, 4)}-${clean.slice(4, 8)}`
}

// Iniciales para el avatar cuando el usuario aún no cargó
export function getInitials(user: User | null): string {
  const initials = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .map((part) => part!.charAt(0))
    .join("")

  return initials.toUpperCase() || "?"
}

// Hora legible de la instalación (si se registró)
export function formatTime(iso?: string) {
  if (!iso) return null

  return new Date(iso).toLocaleTimeString("es-VE", {
    hour: "2-digit",
    minute: "2-digit",
  })
}


export function getItemsPerPage(width: number, MAX_ITEMS_PER_PAGE: number) {
  if (width >= 1024) return MAX_ITEMS_PER_PAGE
  if (width >= 640) return 4
  return 2
}

// Construye los ítems de una paginación numérica con elipsis en los extremos
export function buildPageItems(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const items: Array<number | "ellipsis"> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) items.push("ellipsis")

  for (let page = start; page <= end; page += 1) {
    items.push(page)
  }

  if (end < total - 1) items.push("ellipsis")

  items.push(total)

  return items
}

// Toma el primer valor de texto disponible entre varias claves de Nominatim
function pickPart(parts: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = parts[key]
    if (typeof value === "string" && value.trim()) return value.trim()
  }

  return ""
}

export function addressFromProperties(properties: unknown): AddressStepForm | null {
  if (!properties || typeof properties !== "object") return null

  const record = properties as Record<string, unknown>
  const parts =
    record.address && typeof record.address === "object"
      ? (record.address as Record<string, unknown>)
      : {}

  const urbanization = pickPart(parts, [
    "suburb",
    "neighbourhood",
    "city_district",
    "quarter",
    "village",
    "hamlet",
  ])
  const street = pickPart(parts, [
    "road",
    "pedestrian",
    "footway",
    "path",
    "residential",
  ])
  const houseNumber = pickPart(parts, ["house_number", "building"])

  const composed = [urbanization, street, houseNumber].filter(Boolean).join(", ")
  const displayName =
    typeof record.display_name === "string" ? record.display_name.trim() : ""
  const addressComplete = composed || displayName

  if (!addressComplete) return null

  return { urbanization, street, houseNumber, addressComplete }
}

// Valida un campo del tramo del drop (opcional, no negativo, máximo 2 decimales)
export function validateDrop(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return undefined

  if (!DROP_REGEX.test(trimmed)) return "Usa solo números con máximo 2 decimales"
  if (Number(trimmed) > DROP_LIMIT) return "El valor excede el límite permitido"

  return undefined
}