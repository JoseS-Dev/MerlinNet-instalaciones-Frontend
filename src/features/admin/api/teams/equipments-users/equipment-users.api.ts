import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import { buildQuery } from "@/shared/config/common";
import type {
    CreateEquipmentUserDto,
    PaginationParams,
    EquipmentUser
} from "@/shared/types"

// Servicio para consumir el modulo de pivote (equipos - usuarios)
const crud = createCrudService<EquipmentUser, CreateEquipmentUserDto>("/equipments-users")

export class EquipmentUserService {
    // Método para crear una nueva relación entre equipo y usuario
    createEquipmentUser(data: CreateEquipmentUserDto) {
        return crud.create(data)
    }

    // Metodo para obtener todas las relaciones entre equipos y usuarios
    getAllEquipmentUsers(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Metodo para obtenr todos los integrantes de un equipo por su ID
    getAllUsersByEquipmentId(equipmentId: number, params?: PaginationParams, signal?: AbortSignal) {
        return fetchWithToken(`/equipments-users/team/${equipmentId}${buildQuery(params)}`, {
            method: "GET",
            signal
        })
    }

    // Metodo para eliminar una relación entre equipo y usuario por su ID
    deleteEquipmentUser(teamId: number, userId: number) {
        return fetchWithToken(`/equipments-users/team/${teamId}/user/${userId}`, {
            method: "DELETE"
        })
    }
}
