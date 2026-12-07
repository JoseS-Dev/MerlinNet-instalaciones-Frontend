import { fetchWithToken } from "@/shared/lib/function";
import type {
    CreateMaterialInstallationDto,
    UpdateMaterialInstallationDto,
    PaginationParams
} from "@/shared/types"

// Servicio para consumir el modulo de materiales
export class MaterialInstallationService {
    
    // Método para crear una nueva instalación de material
    async createMaterialInstallation(data: CreateMaterialInstallationDto) {
        const response = await fetchWithToken("/material-installation", {
            method: "POST",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para obtener todos los materiales utilizados en una instalación
    async getAllMaterialInstallations(installationId: number, params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/material-installation/installation/${installationId}${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Metodo para actualizar la cantidad de un material utilizado en una instalación
    async updateMaterialInstallation(id: number, data: UpdateMaterialInstallationDto) {
        const response = await fetchWithToken(`/material-installation/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para eliminar un material utilizado en una instalación por su ID
    async deleteMaterialInstallation(id: number) {
        const response = await fetchWithToken(`/material-installation/${id}`, {
            method: "DELETE"
        });
        return response
    }
}