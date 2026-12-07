import {useState, useCallback, useRef} from 'react';
import {InstallationService} from '@/features/technical/api/installations/installation/installation.api';
import type {
    Installation,
    PaginationParams,
    ApiResponse,
} from '@/shared/types';

const installationService = new InstallationService();

// Hook personalizado para manejar instalaciones
export function useInstallation() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [installations, setInstallations] = useState<Installation[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para crear una nueva instalación
    const createInstallation = useCallback(async (data: FormData) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<Installation> = await installationService.createInstallation(data);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch {
            setError('Error al crear la instalación');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todas las instalaciones
    const getAllInstallations = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<Installation[]> = await installationService.getAllInstallations(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setInstallations(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch {
            setError('Error al obtener las instalaciones');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Metodo para obtener todas las instalaciones por ID de equipo
    const getAllInstallationsByEquipmentId = useCallback(async (equipmentId: number, params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<Installation[]> = await installationService.getAllInstallationsByEquipmentId(equipmentId, params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setInstallations(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch {
            setError('Error al obtener las instalaciones por ID de equipo');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para obtener una instalación por su ID
    const getInstallationById = useCallback(async (id: number) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<Installation> = await installationService.getInstallationById(id);
            return {success: response.success, data: response.data}
        }
        catch {
            setError('Error al obtener la instalación');
            return {success: false, data: null}
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para actualizar una instalación existente
    const updateInstallation = useCallback(async (id: number, data: FormData) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<Installation> = await installationService.updateInstallation(id, data);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch {
            setError('Error al actualizar la instalación');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para actualizar el estado de una instalación
    const updateInstallationStatus = useCallback(async (id: number, status: boolean) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<Installation> = await installationService.updateInstallationStatus(id, status);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch {
            setError('Error al actualizar el estado de la instalación');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para eliminar una instalación por su ID
    const deleteInstallation = useCallback(async (id: number) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await installationService.deleteInstallation(id);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success}
        }
        catch {
            setError('Error al eliminar la instalación');
            return {success: false}
        }
        finally {
            setLoading(false)
        }
    }, [])

    return {
        loading,
        error,
        installations,
        setInstallations,
        totalPages,
        total,
        createInstallation,
        getAllInstallations,
        getAllInstallationsByEquipmentId,
        getInstallationById,
        updateInstallation,
        updateInstallationStatus,
        deleteInstallation,
    }
}