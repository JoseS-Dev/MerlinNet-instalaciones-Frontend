import { createCrudService } from "@/shared/lib/factory";
import type {
    CreateAddressDto,
    UpdateAddressDto,
    PaginationParams,
    Address
} from "@/shared/types"

// Servicio para consumir el modulo de direcciones
const crud = createCrudService<Address, CreateAddressDto, UpdateAddressDto>("/address")

export class AddressService {
    // Método para crear una nueva dirección
    createAddress(data: CreateAddressDto) {
        return crud.create(data)
    }

    // Método para obtener todas las direcciones
    getAllAddresses(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener una dirección por su ID
    getAddressById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar una dirección existente
    updateAddress(id: number, data: UpdateAddressDto) {
        return crud.update(id, data)
    }

    // Método para eliminar una dirección por su ID
    deleteAddress(id: number) {
        return crud.remove(id)
    }
}
