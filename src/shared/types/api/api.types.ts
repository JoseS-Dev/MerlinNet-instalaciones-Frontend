import { InstallationStatus, InvitationStatus, UserRole } from "@/shared/config/enum";

interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    [key: string]: number | unknown;
}

// Defino la interfaz de las respuestas de la API
export interface ApiResponse<T, M = PaginationMeta> {
    success: boolean;
    message: string;
    data: T;
    meta?: M;
}

// URL de un archivo guardado en el almacenamiento (disco o S3)
export interface StorageAssetUrl {
    /** URL absoluta (S3 firmado) o ruta servida por la API (disco). */
    url: string;
    /** Segundos de validez de la URL firmada; `null` cuando es pública. */
    expiresIn: number | null;
}

// Interfaz para los parametros de paginación
export interface PaginationParams {
    page?: number;
    limit?: number;
    month?: number;
    year?: number;
    search?: string;
    role?: UserRole;
    status?: InstallationStatus;
}

// Interfaz paralosparamentros de paginación para la invitaciones
export interface InvitationPaginationParams extends Omit<PaginationParams, 'status'> {
    status?: InvitationStatus;
}

export interface ProtectedRouteProps {
    allowedRoles: typeof UserRole[keyof typeof UserRole][];
    redirectTo?: string;
}

