import {useState, useCallback, useRef} from "react";
import { InvitationService } from "@/features/auth/api/auth/invitations/invitation.api";
import type {
    CreateInvitation,
    UpdateInvitation,
    Invitation,
    InvitationPaginationParams,
    CreateInvitationResponse,
    ValidateInvitationResponse,
    ApiResponse
} from "@/shared/types";
import type { InvitationStatus } from "@/shared/config/enum";

const invitationService = new InvitationService();

// Hook personalizado para manejar invitaciones
export function useInvitations(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [invitations, setInvitations] = useState<Invitation[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef(0);
    const requestId = useRef(0);

    // Método para crear una nueva invitación
    const createInvitation = useCallback(async (data: CreateInvitation) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<CreateInvitationResponse> = await invitationService.createInvitation(data);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al crear la invitación");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para obtener todas las invitaciones
    const getAllInvitations = useCallback(async (params: InvitationPaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Invitation[]> = await invitationService.getAllInvitations(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setInvitations(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError("Error al obtener las invitaciones");
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para validar una invitación
    const validateInvitation = useCallback(async (code: string) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<ValidateInvitationResponse> = await invitationService.validateInvitation(code);
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al validar la invitación");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para obtener una invitación por su ID
    const getInvitationById = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Invitation> = await invitationService.getInvitationById(id);
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al obtener la invitación");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para actualizar una invitación
    const updateInvitation = useCallback(async (id: number, data: UpdateInvitation) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Invitation> = await invitationService.updateInvitation(id, data);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al actualizar la invitación");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para cambiar el estado de una invitación
    const changeInvitationStatus = useCallback(async (id: number, newStatus: InvitationStatus) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Invitation> = await invitationService.changeInvitationStatus(id, newStatus);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al cambiar el estado de la invitación");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para eliminar una invitación
    const deleteInvitation = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await invitationService.deleteInvitation(id);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success}
        }
        catch{
            setError("Error al eliminar la invitación");
            return {success: false}
        }
        finally{
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        invitations,
        totalPages,
        total,
        createInvitation,
        getAllInvitations,
        validateInvitation,
        getInvitationById,
        updateInvitation,
        changeInvitationStatus,
        deleteInvitation
    }
}