import { fetchWithToken } from "@/shared/lib/function";
import type {
    CreateMaterialDto,
    UpdatedMaterialDto,
    PaginationParams
} from "@/shared/types"

// Servicio para consumir el modulo de materiales
export class MaterialService {
    // Método para crear un nuevo material
    async createMaterial(data: CreateMaterialDto) {
        const response = await fetchWithToken("/materials", {
            method: "POST",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para obtener todos los materiales
    async getAllMaterials(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        if(params?.search) queryParams.append("search", params.search)
        
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/materials${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Método para obtener un material por su ID
    async getMaterialById(id: number) {
        const response = await fetchWithToken(`/materials/${id}`, {
            method: "GET"
        });
        return response
    }

    // Método para actualizar un material existente
    async updateMaterial(id: number, data: UpdatedMaterialDto) {
        const response = await fetchWithToken(`/materials/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para eliminar un material por su ID
    async deleteMaterial(id: number) {
        const response = await fetchWithToken(`/materials/${id}`, {
            method: "DELETE"
        });
        return response
    }
    
}