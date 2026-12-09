import { useState, useCallback, useRef } from 'react';
import { SubscriptionService } from '@/features/admin/api/subscriptions/subscription.api';
import type {
    CreateSubscriptionDto,
    UpdateSubscriptionDto,
    PaginationParams,
    ApiResponse,
    Subscription
} from '@/shared/types';

const subscriptionService = new SubscriptionService();

// Hook personalizado para manejar suscripciones
export function useSubscriptions(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para crear una nueva suscripción
    const createSubscription = useCallback(async (data: CreateSubscriptionDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Subscription> = await subscriptionService.createSubscription(data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al crear la suscripción');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todas las suscripciones
    const getAllSubscriptions = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Subscription[]> = await subscriptionService.getAllSubscriptions(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setSubscriptions(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError('Error al obtener las suscripciones');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para obtener una suscripción por su ID
    const getSubscriptionById = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Subscription> = await subscriptionService.getSubscriptionById(id);
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al obtener la suscripción');
            return {success: false, data: null}
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para actualizar una suscripción existente
    const updateSubscription = useCallback(async (id: number, data: UpdateSubscriptionDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Subscription> = await subscriptionService.updateSubscription(id, data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al actualizar la suscripción');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para eliminar una suscripción por su ID
    const deleteSubscription = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response = await subscriptionService.deleteSubscription(id);
            // El backend responde 204 sin cuerpo: en ese caso no hay ApiResponse que leer
            const success = typeof response?.success === 'boolean'
                ? response.success
                : response instanceof Response && response.ok;
            if(success) mutationVersion.current += 1;
            return {success}
        }
        catch{
            setError('Error al eliminar la suscripción');
            return {success: false}
        }
        finally {
            setLoading(false)
        }
    }, [])

    return {
        loading,
        error,
        subscriptions,
        setSubscriptions,
        totalPages,
        total,
        createSubscription,
        getAllSubscriptions,
        getSubscriptionById,
        updateSubscription,
        deleteSubscription
    }
}