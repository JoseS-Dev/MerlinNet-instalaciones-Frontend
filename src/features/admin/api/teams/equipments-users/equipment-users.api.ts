import { fetchWithToken } from "@/shared/lib/function";
import type {
    CreateEquipmentUserDto,
    PaginationParams
} from "@/shared/types"

// Servicio para consumir el modulo de pivote (equipos - usuarios)
export class EquipmentUserService {
    // Método para crear una nueva relación entre equipo y usuario
    async createEquipmentUser(data: CreateEquipmentUserDto) {
        const response = await fetchWithToken("/equipments-users", {
            method: "POST",
            body: JSON.stringify(data),
        });
        return response
    }

    // Metodo para obtener todas las relaciones entre equipos y usuarios
    async getAllEquipmentUsers(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/equipments-users${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Metodo para obtenr todos los integrantes de un equipo por su ID
    async getAllUsersByEquipmentId(equipmentId: number, params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/equipments-users/team/${equipmentId}${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Metodo para eliminar una relación entre equipo y usuario por su ID
    async deleteEquipmentUser(teamId: number, userId: number) {
        const response = await fetchWithToken(`/equipments-users/team/${teamId}/user/${userId}`, {
            method: "DELETE"
        });
        return response
    }
}