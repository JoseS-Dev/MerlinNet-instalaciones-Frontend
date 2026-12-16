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

