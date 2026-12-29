import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import type { StorageAssetUrl } from "@/shared/types";
import type {
    Client,
    ApiResponse,
    PaginationParams
} from '@/shared/types'

// Servicio para consumir el modulo de los clientes
const crud = createCrudService<Client, FormData, FormData>("/client")

export class ClientService {
    // Método para crear un nuevo cliente
    createClient(data: FormData) {
        return crud.create(data)
    }

    // Método para obtener todos los clientes
    getAllClients(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener un cliente por su id
    getClientById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar un cliente
    updateClient(id: number, data: FormData) {
        return crud.update(id, data)
    }

    // Metodo para obtener la URl de la foto de la cedula del cliente
    async getIdentificationFileUrl(id: number): Promise<ApiResponse<StorageAssetUrl>> {
        return fetchWithToken(`/client/${id}/identification`, {
            method: "GET",
            credentials: "include"
        })
    }

    // Método para obtener la URl de la foto del cliente
    async getClientPhotoUrl(id: number): Promise<ApiResponse<StorageAssetUrl>> {
        return fetchWithToken(`/client/${id}/identification/url`, {
            method: "GET",
            credentials: "include"
        })
    }

    // Método para eliminar un cliente
    deleteClient(id: number) {
        return crud.remove(id)
    }
}