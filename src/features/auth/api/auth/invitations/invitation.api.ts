import { fetchWithToken } from "@/shared/lib/function";
import { InvitationStatus } from "@/shared/config/enum";
import type {
    CreateInvitation,
    UpdateInvitation, 
    InvitationPaginationParams, 
    ValidateInvitationResponse, 
    ApiResponse
} from '@/shared/types'

// Servicio para consumir el modulo de las invitaciones
export class InvitationService {
    // Método para crear una nueva invitación
    async createInvitation(data: CreateInvitation){
        const invitation = await fetchWithToken("/invitations", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return invitation;
    }

    // Método para obtener todas las invitaciones
    async getAllInvitations(params?: InvitationPaginationParams){
        const queryParams = new URLSearchParams();
        if(params?.page) queryParams.append("page", params.page.toString());
        if(params?.limit) queryParams.append("limit", params.limit.toString());
        if(params?.role) queryParams.append("role", params.role.toString());
        if(params?.search) queryParams.append("search", params.search);
        if(params?.status) queryParams.append("status", params.status.toString());
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";
        const invitations = await fetchWithToken(`/invitations${queryString}`, {
            method: "GET"
        });
        return invitations;
    }

    // Método para validar que la invtación es valida
    async validateInvitation(code: string) : Promise<ApiResponse<ValidateInvitationResponse>> {
        const queryParams = new URLSearchParams();
        queryParams.append("code", code);
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";
        const invitation = await fetchWithToken(`/invitations/validate${queryString}`, {
            method: "GET"
        });
        return invitation;
    }

    // Método para obtener una invitación por su id
    async getInvitationById(id: number){
        const invitation = await fetchWithToken(`/invitations/${id}`, {
            method: "GET"
        });
        return invitation;
    }

    // Método para actualizar una invitación
    async updateInvitation(id: number, data: UpdateInvitation){
        const invitation = await fetchWithToken(`/invitations/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data)
        });
        return invitation;
    }

    // Método para cambiar el estado de una invitación
    async changeInvitationStatus(id: number,newStatus: InvitationStatus){
        const invitation = await fetchWithToken(`/invitations/status/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ newStatus })
        });
        return invitation;
    }

    // Método para eliminar una invitación
    async deleteInvitation(id: number){
        const invitation = await fetchWithToken(`/invitations/${id}`, {
            method: "DELETE"
        });
        return invitation;
    }

}