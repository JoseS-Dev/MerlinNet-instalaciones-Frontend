import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import { buildQuery } from "@/shared/config/common";
import { InvitationStatus } from "@/shared/config/enum";
import type {
    CreateInvitation,
    UpdateInvitation,
    Invitation,
    InvitationPaginationParams,
    ValidateInvitationResponse,
    ApiResponse
} from '@/shared/types'

// Servicio para consumir el modulo de las invitaciones
const crud = createCrudService<Invitation, CreateInvitation, UpdateInvitation, InvitationPaginationParams>("/invitations")

export class InvitationService {
    // Método para crear una nueva invitación
    createInvitation(data: CreateInvitation) {
        return crud.create(data)
    }

    // Método para obtener todas las invitaciones
    getAllInvitations(params?: InvitationPaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para validar que la invtación es valida
    async validateInvitation(code: string): Promise<ApiResponse<ValidateInvitationResponse>> {
        return fetchWithToken(`/invitations/validate${buildQuery({ code })}`, {
            method: "GET"
        })
    }

    // Método para obtener una invitación por su id
    getInvitationById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar una invitación
    updateInvitation(id: number, data: UpdateInvitation) {
        return crud.update(id, data)
    }

    // Método para cambiar el estado de una invitación
    changeInvitationStatus(id: number, newStatus: InvitationStatus) {
        return fetchWithToken(`/invitations/status/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ newStatus })
        })
    }

    // Método para eliminar una invitación
    deleteInvitation(id: number) {
        return crud.remove(id)
    }
}
