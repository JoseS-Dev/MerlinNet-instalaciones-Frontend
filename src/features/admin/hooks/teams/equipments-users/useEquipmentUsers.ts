import {useState, useCallback, useRef} from 'react';
import { EquipmentUserService } from '@/features/admin/api/teams/equipments-users/equipment-users.api';
import type {
    CreateEquipmentUserDto,
    PaginationParams,
    ApiResponse,
    EquipmentUser
} from '@/shared/types';

const equipmentUserService = new EquipmentUserService();

// Hook personalizado para manejar usuarios de equipos
export function useEquipmentUsers(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [equipmentUsers, setEquipmentUsers] = useState<EquipmentUser[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para crear un nuevo usuario de equipo
    const createEquipmentUser = useCallback(async (data: CreateEquipmentUserDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<EquipmentUser> = await equipmentUserService.createEquipmentUser(data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al crear el usuario de equipo');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todos los usuarios de equipos
    const getAllEquipmentUsers = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<EquipmentUser[]> = await equipmentUserService.getAllEquipmentUsers(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setEquipmentUsers(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError('Error al obtener los usuarios de equipos');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para obtener todos los usuarios de un equipo específico
    const getEquipmentUsersByEquipmentId = useCallback(async (equipmentId: number, params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<EquipmentUser[]> = await equipmentUserService.getAllUsersByEquipmentId(equipmentId, params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setEquipmentUsers(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError('Error al obtener los usuarios del equipo');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para eliminar un usuario de equipo
    const deleteEquipmentUser = useCallback(async (teamId: number, userId: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await equipmentUserService.deleteEquipmentUser(teamId, userId);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success}
        }
        catch{
            setError('Error al eliminar el usuario de equipo');
            return {success: false}
        }
        finally {
            setLoading(false);
        }
    }, [])

    return {
        loading,
        error,
        equipmentUsers,
        totalPages,
        total,
        createEquipmentUser,
        getAllEquipmentUsers,
        getEquipmentUsersByEquipmentId,
        deleteEquipmentUser
    }

}