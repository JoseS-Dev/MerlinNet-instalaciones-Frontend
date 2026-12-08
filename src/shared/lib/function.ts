import { UserRole } from "../config/enum"
import { API_URL } from "../config/constant"
import {
  dispatchUnauthorized,
  getAccessToken,
  refreshSession
} from "@/shared/lib/session-client";
import { ApiError } from "./error";
import { PASSWORD_MIN_LENGTH } from "../config/constant";
import type { PasswordStrength } from "@/shared/config/common"
import type { User } from "../types";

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
  [UserRole.Usuario]: '/technical/inicio',
}

export const ROLE_LABEL: Record<UserRole, string> = {
  [UserRole.Administrador]: "Administrador",
  [UserRole.Usuario]: "Técnico",
}

// Prefijos de rutas válidas por rol para no redirigir a un aréa ajena
const ROLES_ROUTE_PREFIXES: Record<UserRole, string[]> = {
  [UserRole.Administrador]: ['/admin'],
  [UserRole.Usuario]: ['/technical'],
}

// Un solo formateador reutilizado en cada render
const DATE_FORMATTER = new Intl.DateTimeFormat("es-VE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
})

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

export function formatDate(date = new Date()): string {
  const formatted = DATE_FORMATTER.format(date)

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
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




export function getItemsPerPage(width: number, MAX_ITEMS_PER_PAGE: number) {
  if (width >= 1024) return MAX_ITEMS_PER_PAGE
  if (width >= 640) return 4
  return 2
}