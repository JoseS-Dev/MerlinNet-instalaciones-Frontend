import { fetchWithToken } from "@/shared/lib/function";
import type {
    CreateEquipmentDto,
    UpdateEquipmentDto,
    PaginationParams
} from "@/shared/types"

// Servicio para consumir el modulo de equipos
export class EquipmentService {
    // Método para crear un nuevo equipo
    async createEquipment(data: CreateEquipmentDto) {
        const response = await fetchWithToken("/equipments", {
            method: "POST",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para obtener todos los equipos
    async getAllEquipments(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        if(params?.search) queryParams.append("search", params.search)
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/equipments${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Método para obtener los equipos a los que pertenece el usuario autenticado
    async getMyEquipments(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        if(params?.search) queryParams.append("search", params.search)
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/equipments/mine${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Método para obtener un equipo por su ID
    async getEquipmentById(id: number) {
        const response = await fetchWithToken(`/equipments/${id}`, {
            method: "GET"
        });
        return response
    }

    // Método para actualizar un equipo existente
    async updateEquipment(id: number, data: UpdateEquipmentDto) {
        const response = await fetchWithToken(`/equipments/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para eliminar un equipo por su ID
    async deleteEquipment(id: number) {
        const response = await fetchWithToken(`/equipments/${id}`, {
            method: "DELETE"
        });
        return response
    }
}