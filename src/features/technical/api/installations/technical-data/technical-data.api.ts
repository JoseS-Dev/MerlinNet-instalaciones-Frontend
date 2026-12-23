import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import type { PaginationParams, TechnicalData, ApiResponse, StorageAssetUrl } from "@/shared/types"

// Servicio para consumir el modulo de datos técnicos
const crud = createCrudService<TechnicalData, FormData, FormData>("/technical-data")

export class TechnicalDataService {
    // Método para crear un nuevo dato técnico
    createTechnicalData(data: FormData) {
        return crud.create(data)
    }

    // Método para obtener todos los datos técnicos
    getAllTechnicalData(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener un dato técnico por su ID
    getTechnicalDataById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar un dato técnico existente
    updateTechnicalData(id: number, data: FormData) {
        return crud.update(id, data)
    }

    // Método para obtener la URL de una foto de la NAP por su posición
    // En S3 devuelve una URL firmada de corta duración; en disco, la pública
    getArchiveUrl(id: number, index: number): Promise<ApiResponse<StorageAssetUrl>> {
        return fetchWithToken(`/technical-data/${id}/archives/${index}/url`, {
            method: "GET",
        })
    }

    // Método para eliminar un dato técnico por su ID
    deleteTechnicalData(id: number) {
        return crud.remove(id)
    }
}
