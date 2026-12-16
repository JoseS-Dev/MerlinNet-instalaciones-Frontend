import { createCrudService } from "@/shared/lib/factory";
import type {
    CreateSubscriptionDto,
    UpdateSubscriptionDto,
    PaginationParams,
    Subscription
} from "@/shared/types"

// Servicio para consumir el modulo de suscripciones (el backend expone /subscription)
const crud = createCrudService<Subscription, CreateSubscriptionDto, UpdateSubscriptionDto>("/subscription")

export class SubscriptionService {
    // Método para crear una nueva suscripción
    createSubscription(data: CreateSubscriptionDto) {
        return crud.create(data)
    }

    // Método para obtener todas las suscripciones
    getAllSubscriptions(params?: PaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener una suscripción por su ID
    getSubscriptionById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar una suscripción existente
    updateSubscription(id: number, data: UpdateSubscriptionDto) {
        return crud.update(id, data)
    }

    // Método para eliminar una suscripción por su ID
    deleteSubscription(id: number) {
        return crud.remove(id)
    }
}
