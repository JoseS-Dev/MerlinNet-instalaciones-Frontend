// Se coloca un required para cada variable de entorno
function required(name: string, value: string | undefined): string {
    if(!value) throw new Error("Falta la variable de entorno: " + name)
    return value
}

export const env = {
    apiUrl: required("VITE_BACKEND_URL", import.meta.env.VITE_BACKEND_URL),
    wsUrl: required("VITE_WS_URL", import.meta.env.VITE_WS_URL),
    uploadsUrl: required("VITE_UPLOADS_URL", import.meta.env.VITE_UPLOADS_URL),
    ticketsUrl: required("VITE_SITE_TICKETS_URL", import.meta.env.VITE_SITE_TICKETS_URL),
    supportNumber: required("VITE_SUPPORT_NUMBER", import.meta.env.VITE_SUPPORT_NUMBER),
    supportEmail: required("VITE_SUPPORT_EMAIL", import.meta.env.VITE_SUPPORT_EMAIL),
    instagramUrl: required("VITE_INSTAGRAM_URL", import.meta.env.VITE_INSTAGRAM_URL),
    mainSiteUrl: required("VITE_MAIN_SITE_URL", import.meta.env.VITE_MAIN_SITE_URL),
    paymentUrl: required("VITE_PAYMENT_URL", import.meta.env.VITE_PAYMENT_URL),
    addressUrl: required("VITE_ADDRESS_URL", import.meta.env.VITE_ADDRESS_URL),
    whatsappUrl: required("VITE_WHATSAPP_URL", import.meta.env.VITE_WHATSAPP_URL),
}