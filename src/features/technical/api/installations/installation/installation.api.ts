import { fetchWithToken } from "@/shared/lib/function";
import type { PaginationParams } from "@/shared/types" 

// Servicio para consumir el modulo de instalaciones
export class InstallationService {
    // Método para crear una nueva instalación
    async createInstallation(data: FormData) {
        const response = await fetchWithToken("/installation", {
            method: "POST",
            body: data,
        });
        return response
    }

    // Método para obtener todas las instalaciones
    async getAllInstallations(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        if(params?.search) queryParams.append("search", params.search)
        if(params?.status !== undefined) queryParams.append("status", params.status.toString())
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/installation${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Método para obtener todas las instalaciones de un equipo por su ID
    async getAllInstallationsByEquipmentId(equipmentId: number, params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        if(params?.search) queryParams.append("search", params.search)
        if(params?.status !== undefined) queryParams.append("status", params.status.toString())
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/installation/team/${equipmentId}${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Método para obtener una instalación por su ID
    async getInstallationById(id: number) {
        const response = await fetchWithToken(`/installation/${id}`, {
            method: "GET"
        });
        return response
    }

    // Método para actualizar una instalación existente
    async updateInstallation(id: number, data: FormData) {
        const response = await fetchWithToken(`/installation/${id}`, {
            method: "PATCH",
            body: data,
        });
        return response
    }

    // Método para actualizar el estado de una instalación existente
    async updateInstallationStatus(id: number, status: boolean){
        const response = await fetchWithToken(`/installation/status/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        });
        return response
    }

    // Método para eliminar una instalación por su ID
    async deleteInstallation(id: number) {
        const response = await fetchWithToken(`/installation/${id}`, {
            method: "DELETE"
        });
        return response
    }


}