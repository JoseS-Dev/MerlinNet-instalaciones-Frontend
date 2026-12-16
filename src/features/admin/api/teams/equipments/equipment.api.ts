import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import { buildQuery } from "@/shared/config/common";
import type {
    CreateEquipmentDto,
    UpdateEquipmentDto,
    PaginationParams,
    Equipment
} from "@/shared/types"

// Servicio para consumir el modulo de equipos
const crud = createCrudService<Equipment, CreateEquipmentDto, UpdateEquipmentDto>("/equipments")

export class EquipmentService {
    // Método para crear un nuevo equipo
    createEquipment(data: CreateEquipmentDto) {
        return crud.create(data)
    }

    // Método para obtener todos los equipos
    getAllEquipments(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener los equipos a los que pertenece el usuario autenticado
    getMyEquipments(params?: PaginationParams, signal?: AbortSignal) {
        return fetchWithToken(`/equipments/mine${buildQuery(params)}`, {
            method: "GET",
            signal
        })
    }

    // Método para obtener un equipo por su ID
    getEquipmentById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar un equipo existente
    updateEquipment(id: number, data: UpdateEquipmentDto) {
        return crud.update(id, data)
    }

    // Método para eliminar un equipo por su ID
    deleteEquipment(id: number) {
        return crud.remove(id)
    }
}
