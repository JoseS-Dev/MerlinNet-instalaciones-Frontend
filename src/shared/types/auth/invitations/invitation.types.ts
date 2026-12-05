import { UserRole, InvitationStatus } from "@/shared/config/enum";

// Defino la interfaz base para las invitaciones
export interface Invitation {
    id: number;
    codePreview: string;
    role: UserRole;
    status: InvitationStatus;
    expiresAt: string;
    usedAt?: string;
    createdAt: string;
    updatedAt: string;
    createdBy: {
        id: number;
        firstName: string;
        lastName: string;
    },
    usedBy?: {
        id: number;
        firstName: string;
        lastName: string;
    }
}

// Defino la interfaz para crear una invitación
export interface CreateInvitation {
    role: UserRole;
}

// Defino la interfaz para actualizar una invitación
export interface UpdateInvitation extends Partial<CreateInvitation> {
    status?: InvitationStatus;
}

// Defino la respuesta que tienela creación de un ticket
export interface CreateInvitationResponse {
    id: number;
    code: string;
    role: UserRole;
    status: InvitationStatus;
    expiresAt: string;
    createdAt: string;
}

// Defino la respuesta de la validación pública del código de invitación
export interface ValidateInvitationResponse {
    valid: boolean;
    reason?: "inexistente" | "usado" | "revocado" | "expirado";
    role?: UserRole;
}