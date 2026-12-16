import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import type {
    CreateUserBaseDto,
    CreateUserAdminDto,
    UpdateUserDto,
    PaginationParams,
    User
} from "@/shared/types";

// Servicio para consumir el modulo de los usuarios
const crud = createCrudService<User, CreateUserBaseDto, UpdateUserDto>("/users")

export class UserService {
    // Método para crear un usuario base
    createBaseUser(data: CreateUserBaseDto) {
        return crud.create(data)
    }

    // Método para crear un nuevo administrador
    async createAdminUser(data: CreateUserAdminDto) {
        return fetchWithToken("/users/admin", {
            method: "POST",
            body: JSON.stringify(data),
        })
    }

    // Métdo para obtener todos los usuarios
    getAllUsers(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener un usuario por su ID
    getUserById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar un usuario
    updateUser(id: number, data: UpdateUserDto) {
        return crud.update(id, data)
    }

    // Método para eliminar un usuario
    deleteUser(id: number) {
        return crud.remove(id)
    }
}
