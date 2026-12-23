import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import { buildQuery } from "@/shared/config/common";
import type { PaginationParams, Installation, ApiResponse, StorageAssetUrl } from "@/shared/types"
import { InstallationStatus } from "@/shared/config/enum";

// Servicio para consumir el modulo de instalaciones
const crud = createCrudService<Installation, FormData, FormData>("/installation")

export class InstallationService {
    // Método para crear una nueva instalación
    createInstallation(data: FormData) {
        return crud.create(data)
    }

    // Método para obtener todas las instalaciones
    getAllInstallations(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener todas las instalaciones de un equipo por su ID
    getAllInstallationsByEquipmentId(
        equipmentId: number,
        params?: PaginationParams,
        signal?: AbortSignal,
    ): Promise<ApiResponse<Installation[]>> {
        return fetchWithToken(`/installation/team/${equipmentId}${buildQuery(params)}`, {
            method: "GET",
            signal,
        })
    }

    // Método para obtener una instalación por su ID
    getInstallationById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar una instalación existente
    updateInstallation(id: number, data: FormData) {
        return crud.update(id, data)
    }

    // Método para actualizar el estado de una instalación existente
    updateInstallationStatus(id: number, status: InstallationStatus) {
        return fetchWithToken(`/installation/status/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        })
    }

    // Método para descargar todos los archivos de las naps de una instalación
    downloadInstallationNaps(id: number): Promise<Response> {
        return fetchWithToken(`/installation/${id}/naps/download`, {
            method: "GET",
            credentials: "include",
        })
    }

    // Método para descargar una nap por su posición en `urlsArchives`
    downloadInstallationNap(id: number, index: number): Promise<Response> {
        return fetchWithToken(`/installation/${id}/naps/${index}`, {
            method: "GET",
            credentials: "include",
        })
    }

    // Método para obtener la URL de una NAP por su posición en `urlsArchives`
    // En S3 devuelve una URL firmada de corta duración; en disco, la pública
    getNapFileUrl(id: number, index: number): Promise<ApiResponse<StorageAssetUrl>> {
        return fetchWithToken(`/installation/${id}/naps/${index}/url`, {
            method: "GET",
        })
    }

    // Método para obtener la URL de la foto de identificación del cliente
    getIdentificationUrl(id: number): Promise<ApiResponse<StorageAssetUrl>> {
        return fetchWithToken(`/installation/${id}/identification/url`, {
            method: "GET",
        })
    }

    // Método para eliminar una instalación por su ID
    deleteInstallation(id: number) {
        return crud.remove(id)
    }
}
