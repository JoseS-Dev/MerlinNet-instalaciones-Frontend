import { fetchWithToken } from "@/shared/lib/function";
import type {
    CreateSubscriptionDto,
    UpdateSubscriptionDto,
    PaginationParams
} from "@/shared/types"

// Servicio para consumir el modulo de suscripciones (el backend expone /subscription)
export class SubscriptionService {
    // Método para crear una nueva suscripción
    async createSubscription(data: CreateSubscriptionDto) {
        const response = await fetchWithToken("/subscription", {
            method: "POST",
            body: JSON.stringify(data),
            headers: {
                "Content-Type": "application/json"
            }
        });
        return response
    }

    // Método para obtener todas las suscripciones
    async getAllSubscriptions(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.page) queryParams.append("page", params.page.toString())
        if(params?.limit) queryParams.append("limit", params.limit.toString())
        if(params?.search) queryParams.append("search", params.search)
        
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/subscription${queryString}`, {
            method: "GET"
        });
        return response
    }

    // Método para obtener una suscripción por su ID
    async getSubscriptionById(id: number) {
        const response = await fetchWithToken(`/subscription/${id}`, {
            method: "GET"
        });
        return response
    }

    // Método para actualizar una suscripción existente
    async updateSubscription(id: number, data: UpdateSubscriptionDto) {
        const response = await fetchWithToken(`/subscription/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        });
        return response
    }

    // Método para eliminar una suscripción por su ID
    async deleteSubscription(id: number) {
        const response = await fetchWithToken(`/subscription/${id}`, {
            method: "DELETE"
        });
        return response
    }
}