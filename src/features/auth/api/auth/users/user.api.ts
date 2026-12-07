import type { 
    CreateUserBaseDto,
    CreateUserAdminDto,
    UpdateUserDto,
    PaginationParams 
} from "@/shared/types";
import { fetchWithToken } from "@/shared/lib/function";

// Servicio para consumir el modulo de los usuarios
export class UserService {
    // Método para crear un usuario base
    async createBaseUser(data: CreateUserBaseDto) {
        const user = await fetchWithToken('/users', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        return user
    }

    // Método para crear un nuevo administrador
    async createAdminUser(data: CreateUserAdminDto) {
        const user = await fetchWithToken('/users/admin', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        return user
    }

    // Métdo para obtener todos los usuarios
    async getAllUsers(params?: PaginationParams) {
        const queryParams = new URLSearchParams();
        if(params?.page) queryParams.append('page', params.page.toString());
        if(params?.limit) queryParams.append('limit', params.limit.toString());
        if(params?.role) queryParams.append('role', params.role.toString());
        const queryString = queryParams.toString();
        const users = await fetchWithToken(`/users${queryString ? `?${queryString}` : ''}`, {
            method: 'GET',
        })
        return users
    }

    // Método para obtener un usuario por su ID
    async getUserById(id: number){
        const user = await fetchWithToken(`/users/${id}`, {
            method: 'GET',
        })
        return user
    }

    // Método para actualizar un usuario
    async updateUser(id: number, data: UpdateUserDto) {
        const user = await fetchWithToken(`/users/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        })
        return user
    }

    // Método para eliminar un usuario
    async deleteUser(id: number) {
        const user = await fetchWithToken(`/users/${id}`, {
            method: 'DELETE',
        })
        return user
    }
}
