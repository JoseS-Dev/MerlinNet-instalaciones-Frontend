import { fetchWithToken } from "@/shared/lib/function";
import type { PaginationParams } from "@/shared/types"

// Servicio para consumir el modulo de datos técnicos
export class TechnicalDataService {
    // Método para crear un nuevo dato técnico
    async createTechnicalData(data: FormData){
        const response = await fetchWithToken("/technical-data", {
            method: "POST",
            body: data,
        });
        return response
    }

    // Método para obtener todos los datos técnicos
    async getAllTechnicalData(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/technical-data${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Método para obtener un dato técnico por su ID
    async getTechnicalDataById(id: number) {
        const response = await fetchWithToken(`/technical-data/${id}`, {
            method: "GET"
        });
        return response
    }

    // Método para actualizar un dato técnico existente
    async updateTechnicalData(id: number, data: FormData) {
        const response = await fetchWithToken(`/technical-data/${id}`, {
            method: "PATCH",
            body: data,
        });
        return response
    }

    // Método para eliminar un dato técnico por su ID
    async deleteTechnicalData(id: number) {
        const response = await fetchWithToken(`/technical-data/${id}`, {
            method: "DELETE"
        });
        return response
    }
}