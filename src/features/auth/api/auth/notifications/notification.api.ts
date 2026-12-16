import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import { buildQuery } from "@/shared/config/common";
import type {
    CreateNotificationDto,
    UpdateNotificationDto,
    PaginationParams,
    Notification
} from "@/shared/types";

// Servicio para consumir el modulo de las notificaciones
const crud = createCrudService<Notification, CreateNotificationDto, UpdateNotificationDto>("/notifications")

export class NotificationService {
    // Método para crear una nueva notificación
    createNotification(data: CreateNotificationDto) {
        return crud.create(data)
    }

    // Método para obtener todas las notificaciones de un usuario
    getAllNotifications(userId: number, params?: PaginationParams, signal?: AbortSignal) {
        return fetchWithToken(`/notifications/user/${userId}${buildQuery(params)}`, {
            method: "GET",
            signal
        })
    }

    // Método apra obtener una notificación por su ID
    getNotificationById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar una notificación
    updateNotification(id: number, data: UpdateNotificationDto) {
        return crud.update(id, data)
    }

    // Método para marcar todas las notificaciones de un usuario como leídas
    markAllNotificationsAsRead(userId: number) {
        return fetchWithToken(`/notifications/markAllAsRead/${userId}`, {
            method: "PATCH"
        })
    }

    // Método para eliminar una notificación
    deleteNotification(id: number) {
        return crud.remove(id)
    }
}
