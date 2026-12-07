import {useState, useCallback, useRef} from 'react';
import { TechnicalDataService } from '@/features/technical/api/installations/technical-data/technical-data.api';
import type {
    TechnicalData,
    PaginationParams,
    ApiResponse,
} from '@/shared/types';

const technicalDataService = new TechnicalDataService();

// Hook personalizado para manejar datos técnicos de las instalaciones
export function useTechnicalData() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [technicalDataList, setTechnicalDataList] = useState<TechnicalData[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para obtener todos los datos técnicos
    const getAllTechnicalData = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<TechnicalData[]> = await technicalDataService.getAllTechnicalData(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setTechnicalDataList(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch {
            setError('Error al obtener los datos técnicos');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para crear un nuevo dato técnico
    const createTechnicalData = useCallback(async (data: FormData) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<TechnicalData> = await technicalDataService.createTechnicalData(data);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch {
            setError('Error al crear el dato técnico');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener un dato técnico por su ID
    const getTechnicalDataById = useCallback(async (id: number) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<TechnicalData> = await technicalDataService.getTechnicalDataById(id);
            return {success: response.success, data: response.data}
        }
        catch {
            setError('Error al obtener el dato técnico');
            return {success: false, data: null}
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para actualizar un dato técnico por su ID
    const updateTechnicalData = useCallback(async (id: number, data: FormData) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<TechnicalData> = await technicalDataService.updateTechnicalData(id, data);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch {
            setError('Error al actualizar el dato técnico');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para eliminar un dato técnico por su ID
    const deleteTechnicalData = useCallback(async (id: number) => {
        try {
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await technicalDataService.deleteTechnicalData(id);
            if (response.success) mutationVersion.current += 1;
            return {success: response.success}
        }
        catch {
            setError('Error al eliminar el dato técnico');
            return {success: false}
        }
        finally {
            setLoading(false)
        }
    }, [])

    return {
        loading,
        error,
        technicalDataList,
        totalPages,
        total,
        getAllTechnicalData,
        createTechnicalData,
        getTechnicalDataById,
        updateTechnicalData,
        deleteTechnicalData,
    }

}