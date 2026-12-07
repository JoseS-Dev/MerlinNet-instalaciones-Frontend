import { API_URL } from "@/shared/config/constant"

const REFRESH_ENDPOINT = "/sessions/refresh"
const REFRESH_LEEWAY_MS = 60_000
const MIN_REFRESH_DELAY_MS = 5_000
const REFRESH_TIMEOUT_MS = 8_000

let accessToken: string | null = null
let sessionUserId: number | null = null
let refreshPromise: Promise<boolean> | null = null
let refreshTimer: ReturnType<typeof setTimeout> | null = null


export function getSessionUserId(): number | null {
    return sessionUserId
}

export function getAccessToken(): string | null {
    return accessToken
}

export function setAccessToken(token: string | null): void {
    accessToken = token
    clearRefreshTimer()
    if (token) scheduleRefresh(token)
}

export function clearSession(): void {
    accessToken = null
    sessionUserId = null
    clearRefreshTimer()
}

export function dispatchUnauthorized(): void {
    clearSession()
    if (typeof window === "undefined") return
    const currentPath = window.location.pathname + window.location.search
    window.dispatchEvent(
        new CustomEvent("auth:unauthorized", {
            detail: { next: currentPath },
        }),
    )
}

function getTokenExpiresAt(token: string): number | null {
    try {
        const payload = token.split(".")[1]
        if (!payload) return null
        const normalized = payload.replace(/-/g, "+").replace(/_/g, "/")
        const padded = normalized.padEnd(
            normalized.length + ((4 - (normalized.length % 4)) % 4),
            "=",
        )
        const decoded = JSON.parse(atob(padded)) as { exp?: number }
        return typeof decoded.exp === "number" ? decoded.exp * 1000 : null
    } catch {
        return null
    }
}

function clearRefreshTimer(): void {
    if (refreshTimer === null) return
    clearTimeout(refreshTimer)
    refreshTimer = null
}

function scheduleRefresh(token: string): void {
    const expiresAt = getTokenExpiresAt(token)
    if (!expiresAt) return
    const delay = Math.max(
        expiresAt - Date.now() - REFRESH_LEEWAY_MS,
        MIN_REFRESH_DELAY_MS,
    )
    refreshTimer = setTimeout(() => {
        refreshTimer = null
        void refreshSession()
    }, delay)
}

async function requestRefresh(): Promise<boolean> {
    // Si el backend no responde, el arranque no debe quedarse esperando indefinidamente.
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), REFRESH_TIMEOUT_MS)

    try {
        const response = await fetch(`${API_URL}${REFRESH_ENDPOINT}`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: "{}",
            signal: controller.signal,
        })

        if (!response.ok) {
            dispatchUnauthorized()
            return false
        }

        const payload = (await response.json().catch(() => null)) as {
            data?: { accessToken?: string, userId?: number }
            accessToken?: string
        } | null
        const token = payload?.data?.accessToken ?? payload?.accessToken ?? null
        const userId = payload?.data?.userId ?? null
        if (typeof userId === "number") sessionUserId = userId
        if (token) setAccessToken(token)
        return true
    } catch (error) {
        // Un timeout no confirma que la sesión haya expirado: solo se descarta
        // la espera. Un 401 o un error de red sí cierran la sesión.
        if (!(error instanceof DOMException && error.name === "AbortError")) {
            dispatchUnauthorized()
        }
        return false
    } finally {
        clearTimeout(timeoutId)
    }
}

export function refreshSession(): Promise<boolean> {
    if (refreshPromise) return refreshPromise
    const promise = requestRefresh()
    refreshPromise = promise
    void promise.finally(() => {
        if (refreshPromise === promise) refreshPromise = null
    })
    return promise
}