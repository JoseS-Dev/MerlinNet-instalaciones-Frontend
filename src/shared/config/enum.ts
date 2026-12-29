// Enum para los roles de los usuarios
// Los valores coinciden con los que envía el backend (strings del enum de Prisma)
export enum UserRole {
    Administrador = "Administrador",
    Tecnico = "Tecnico",
    Vendedor = "Vendedor"
}

// Enum para los tipos de instalación
export enum InstallationType {
    Residencial = "Residencial",
    Juridica = "Juridica"
}

// Enum para los tipos de notificación
export enum NotificationType {
    Informativa = "Informativa",
    Alerta = "Alerta",
    Recordatorio = "Recordatorio"
}

// Enum para los tipos de suscripción
export enum PlanType {
    Residencial = "Residencial",
    Empresarial = "Empresarial",
}

// Enum para los tipos de invitaciones
export enum InvitationStatus {
    Pendiente = "Pendiente",
    Usada = "Usada",
    Revocada = "Revocada",
    Expirada = "Expirada"
}

// Enum para los estados de las instalaciones
export enum InstallationStatus {
    Instalada = "Instalada",
    Pendiente = "Pendiente",
    Cancelada = "Cancelada",
}

// Enum para los estados de las ventas
export enum SaleStatus {
    Oportunidad = "Oportunidad",
    Activo = "Activo",
    Anulado = "Anulado",
}