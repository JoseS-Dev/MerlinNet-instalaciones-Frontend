import { createCrudService } from "@/shared/lib/factory";
import type {
    CreateMaterialDto,
    UpdatedMaterialDto,
    PaginationParams,
    Material
} from "@/shared/types"

// Servicio para consumir el modulo de materiales
const crud = createCrudService<Material, CreateMaterialDto, UpdatedMaterialDto>("/material")

export class MaterialService {
    // Método para crear un nuevo material
    createMaterial(data: CreateMaterialDto) {
        return crud.create(data)
    }

    // Método para obtener todos los materiales
    getAllMaterials(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener un material por su ID
    getMaterialById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar un material existente
    updateMaterial(id: number, data: UpdatedMaterialDto) {
        return crud.update(id, data)
    }

    // Método para eliminar un material por su ID
    deleteMaterial(id: number) {
        return crud.remove(id)
    }
}
