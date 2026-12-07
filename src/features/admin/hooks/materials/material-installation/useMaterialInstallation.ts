import { useState, useCallback, useRef } from 'react';
import { MaterialInstallationService } from '@/features/admin/api/materials/material-installation/material-installation.api';
import type {
    CreateMaterialInstallationDto,
    UpdateMaterialInstallationDto,
    PaginationParams,
    ApiResponse,
    MaterialInstallation
} from '@/shared/types';

const materialInstallationService = new MaterialInstallationService();

// Hook personalizado para manejar instalaciones de materiales
export function useMaterialInstallation(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [materialInstallations, setMaterialInstallations] = useState<MaterialInstallation[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para crear una nueva instalación de material
    const createMaterialInstallation = useCallback(async (data: CreateMaterialInstallationDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<MaterialInstallation> = await materialInstallationService.createMaterialInstallation(data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al crear la instalación de material');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todas las instalaciones de materiales
    const getAllMaterialInstallations = useCallback(async (installationId: number, params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<MaterialInstallation[]> = await materialInstallationService.getAllMaterialInstallations(installationId, params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setMaterialInstallations(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError('Error al obtener las instalaciones de materiales');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para actualizar una instalación de material
    const updateMaterialInstallation = useCallback(async (id: number, data: UpdateMaterialInstallationDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<MaterialInstallation> = await materialInstallationService.updateMaterialInstallation(id, data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al actualizar la instalación de material');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para eliminar una instalación de material
    const deleteMaterialInstallation = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await materialInstallationService.deleteMaterialInstallation(id);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success}
        }
        catch{
            setError('Error al eliminar la instalación de material');
            return {success: false}
        }
        finally {
            setLoading(false)
        }
    }, [])


    return {
        loading,
        error,
        materialInstallations,
        setMaterialInstallations,
        totalPages,
        total,
        createMaterialInstallation,
        getAllMaterialInstallations,
        updateMaterialInstallation,
        deleteMaterialInstallation
    }

}