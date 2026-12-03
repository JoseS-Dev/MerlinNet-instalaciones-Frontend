// Se coloca un required para cada variable de entorno
function required(name: string, value: string | undefined): string {
    if(!value) throw new Error("Falta la variable de entorno: " + name)
    return value
}

export const env = {
    apiUrl: required("VITE_BACKEND_URL", import.meta.env.VITE_BACKEND_URL),
    wsUrl: required("VITE_WS_URL", import.meta.env.VITE_WS_URL),
    ticketsUrl: required("VITE_SITE_TICKETS_URL", import.meta.env.VITE_SITE_TICKETS_URL),
}