import { fetchWithToken } from "@/shared/lib/function";
import type {
    CreateAddressDto,
    UpdateAddressDto,
    PaginationParams
} from "@/shared/types"

// Servicio para consumir el modulo de direcciones
export class AddressService {
    // Método para crear una nueva dirección
    async createAddress(data: CreateAddressDto) {
        const response = await fetchWithToken("/address", {
            method: "POST",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para obtener todas las direcciones
    async getAllAddresses(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/address${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Método para obtener una dirección por su ID
    async getAddressById(id: number) {
        const response = await fetchWithToken(`/address/${id}`, {
            method: "GET"
        });
        return response
    }

    // Método para actualizar una dirección existente
    async updateAddress(id: number, data: UpdateAddressDto) {
        const response = await fetchWithToken(`/address/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para eliminar una dirección por su ID
    async deleteAddress(id: number) {
        const response = await fetchWithToken(`/address/${id}`, {
            method: "DELETE"
        });
        return response
    }
}