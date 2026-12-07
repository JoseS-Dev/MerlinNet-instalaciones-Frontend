import { useState, useCallback, useRef } from 'react';
import { AddressService } from '@/features/technical/api/installations/address/address.api';
import type {
    CreateAddressDto,
    UpdateAddressDto,
    PaginationParams,
    ApiResponse,
    Address
} from '@/shared/types';

const addressService = new AddressService();

// Hook personalizado para manejar direcciones de las instalaciones
export function useAddress(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para crear una nueva dirección
    const createAddress = useCallback(async (data: CreateAddressDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Address> = await addressService.createAddress(data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al crear la dirección');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todas las direcciones
    const getAllAddresses = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Address[]> = await addressService.getAllAddresses(params);
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setAddresses(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError('Error al obtener las direcciones');
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para obtener una dirección por su ID
    const getAddressById = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Address> = await addressService.getAddressById(id);
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al obtener la dirección');
            return {success: false, data: null}
        }
        finally {
            setLoading(false);
        }
    }, [])

    // Método para actualizar una dirección
    const updateAddress = useCallback(async (id: number, data: UpdateAddressDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Address> = await addressService.updateAddress(id, data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError('Error al actualizar la dirección');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para eliminar una dirección
    const deleteAddress = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await addressService.deleteAddress(id);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success}
        }
        catch{
            setError('Error al eliminar la dirección');
            return {success: false}
        }
        finally {
            setLoading(false)
        }
    }, [])

    return {
        loading,
        error,
        addresses,
        setAddresses,
        totalPages,
        total,
        createAddress,
        getAllAddresses,
        getAddressById,
        updateAddress,
        deleteAddress
    }

}