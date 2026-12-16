import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import { buildQuery } from "@/shared/config/common";
import type {
    CreateMaterialInstallationDto,
    UpdateMaterialInstallationDto,
    PaginationParams,
    MaterialInstallation
} from "@/shared/types"

// Servicio para consumir el modulo de materiales
const crud = createCrudService<MaterialInstallation, CreateMaterialInstallationDto, UpdateMaterialInstallationDto>("/material-installation")

export class MaterialInstallationService {
    // Método para crear una nueva instalación de material
    createMaterialInstallation(data: CreateMaterialInstallationDto) {
        return crud.create(data)
    }

    // Método para obtener todos los materiales utilizados en una instalación
    getAllMaterialInstallations(installationId: number, params?: PaginationParams, signal?: AbortSignal) {
        return fetchWithToken(`/material-installation/installation/${installationId}${buildQuery(params)}`, {
            method: "GET",
            signal
        })
    }

    // Metodo para actualizar la cantidad de un material utilizado en una instalación
    updateMaterialInstallation(id: number, data: UpdateMaterialInstallationDto) {
        return crud.update(id, data)
    }

    // Método para eliminar un material utilizado en una instalación por su ID
    deleteMaterialInstallation(id: number) {
        return crud.remove(id)
    }
}
