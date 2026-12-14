import { useState, useCallback, useRef } from 'react';
import { EquipmentService } from '@/features/admin/api/teams/equipments/equipment.api';
import type {
    CreateEquipmentDto,
    UpdateEquipmentDto,
    PaginationParams,
    ApiResponse,
    Equipment
} from '@/shared/types';

const equipmentService = new EquipmentService();

// Hook personalizado para manejar equipos
export function useEquipment(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [equipments, setEquipments] = useState<Equipment[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para crear un nuevo equipo
    const createEquipment = useCallback(async (data: CreateEquipmentDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Equipment> = await equipmentService.createEquipment(data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al crear el equipo');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todos los equipos
    const getAllEquipments = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Equipment[]> = await equipmentService.getAllEquipments(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setEquipments(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError('Error al obtener los equipos');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para obtener los equipos del usuario autenticado
    const getMyEquipments = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Equipment[]> = await equipmentService.getMyEquipments(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setEquipments(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError('Error al obtener los equipos del usuario');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para obtener un equipo por su ID
    const getEquipmentById = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Equipment> = await equipmentService.getEquipmentById(id);
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al obtener el equipo');
            return {success: false, data: null}
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para actualizar un equipo existente
    const updateEquipment = useCallback(async (id: number, data: UpdateEquipmentDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Equipment> = await equipmentService.updateEquipment(id, data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al actualizar el equipo');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para eliminar un equipo por su ID
    const deleteEquipment = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await equipmentService.deleteEquipment(id);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success}
        }
        catch{
            setError('Error al eliminar el equipo');
            return {success: false}
        }
        finally {
            setLoading(false)
        }
    }, [])

    return {
        loading,
        error,
        equipments,
        setEquipments,
        totalPages,
        total,
        createEquipment,
        getAllEquipments,
        getMyEquipments,
        getEquipmentById,
        updateEquipment,
        deleteEquipment
    }
}