import { useState, useCallback, useRef } from 'react';
import { MaterialService } from '@/features/admin/api/materials/material/material.api';
import type {
    CreateMaterialDto,
    UpdatedMaterialDto,
    PaginationParams,
    ApiResponse,
    Material
} from '@/shared/types';

const materialService = new MaterialService();

// Hook personalizado para manejar materiales
export function useMaterial(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [materials, setMaterials] = useState<Material[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para crear un nuevo material
    const createMaterial = useCallback(async (data: CreateMaterialDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Material> = await materialService.createMaterial(data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al crear el material');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todos los materiales
    const getAllMaterials = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Material[]> = await materialService.getAllMaterials(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setMaterials(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError('Error al obtener los materiales');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para obtener un material por su ID
    const getMaterialById = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Material> = await materialService.getMaterialById(id);
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al obtener el material');
            return {success: false, data: null}
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para actualizar un material existente
    const updateMaterial = useCallback(async (id: number, data: UpdatedMaterialDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Material> = await materialService.updateMaterial(id, data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al actualizar el material');
            return {success: false, data: null}
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para eliminar un material por su ID
    const deleteMaterial = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await materialService.deleteMaterial(id);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success}
        }
        catch{
            setError('Error al eliminar el material');
            return {success: false}
        }
        finally {
            setLoading(false);
        }
    }, [])

    return {
        loading,
        error,
        materials,
        setMaterials,
        totalPages,
        total,
        createMaterial,
        getAllMaterials,
        getMaterialById,
        updateMaterial,
        deleteMaterial
    }
}