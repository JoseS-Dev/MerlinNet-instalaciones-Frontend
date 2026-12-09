import {useState, useCallback, useRef} from 'react';
import { UserService } from '../../../api/auth/users/user.api';
import type {
    CreateUserBaseDto,
    CreateUserAdminDto,
    UpdateUserDto,
    PaginationParams,
    ApiResponse,
    User
} from '@/shared/types';

const userService = new UserService()

// Hook personalizado para manejar usuarios
export function useUsers(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [total, setTotal] = useState<number>(0);
    const mutationVersion = useRef<number>(0);
    const requestId = useRef<number>(0);

    // Método para crear un nuevo usuario base
    const createBaseUser = useCallback(async (data: CreateUserBaseDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<User> = await userService.createBaseUser(data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data, message: response.message}
        }
        catch{
            setError('Error al crear el usuario base');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para crear un nuevo usuario administrador
    const createAdminUser = useCallback(async (data: CreateUserAdminDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<User> = await userService.createAdminUser(data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data, message: response.message}
        }
        catch{
            setError('Error al crear el usuario administrador');
            return {success: false, data: null}
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todos los usuarios
    const getAllUsers = useCallback(async (params?: PaginationParams) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<User[]> = await userService.getAllUsers(params);
            if(mutationVersion.current !== version || id !== requestId.current) return;
            setUsers(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
            setTotal(response.meta?.total || 0);
        }
        catch{
            setError("Error al obtener los usuarios activos");
        }
        finally{
            setLoading(false)
        }
    }, [])

    // Método para obtener un usuario por su ID
    const getUserById = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<User> = await userService.getUserById(id);
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al obtener el usuario");
            return {success: false, data: null}
        }
        finally{
            setLoading(false)
        }
    }, [])

    // Método para actualizar un usuario
    const updateUser = useCallback(async (id: number, data: UpdateUserDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<User> = await userService.updateUser(id, data);
            if(response.success) mutationVersion.current += 1;
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al actualizar el usuario");
            return {success: false, data: null}
        }
        finally{
            setLoading(false)
        }
    }, [])

    // Método para eliminar un usuario
    const deleteUser = useCallback(async (id: number) => {
        try{
            setLoading(true)
            setError(null)
            const response = await userService.deleteUser(id)
            // El backend responde 204 sin cuerpo: en ese caso no hay ApiResponse que leer
            const success = typeof response?.success === 'boolean'
                ? response.success
                : response instanceof Response && response.ok
            if(success) mutationVersion.current += 1
            return {success, data: null}
        }
        catch{
            setError("Error al eliminar el usuario")
            return {success: false, data: null}
        }
        finally{
            setLoading(false)
        }
    }, [])

    return {
        loading,
        error,
        users,
        setUsers,
        totalPages,
        total,
        createBaseUser,
        createAdminUser,
        getAllUsers,
        getUserById,
        updateUser,
        deleteUser
    }


}

