import type { 
    CreateNotificationDto, 
    UpdateNotificationDto,
    PaginationParams 
} from "@/shared/types";
import { fetchWithToken } from "@/shared/lib/function";

// Servicio para consumir el modulo de las notificaciones
export class NotificationService {
    // Método para crear una nueva notificación
    async createNotification(data: CreateNotificationDto){
        const notification = await fetchWithToken("/notifications", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return notification;
    }

    // Método para obtener todas las notificaciones de un usuario
    async getAllNotifications(userId: number,params?: PaginationParams){
        const queryParams = new URLSearchParams();
        if(params?.page) queryParams.append("page", params.page.toString());
        if(params?.limit) queryParams.append("limit", params.limit.toString());
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";
        const notifications = await fetchWithToken(`/notifications/user/${userId}${queryString}`, {
            method: "GET"
        });
        return notifications;
    }

    // Método apra obtener una notificación por su ID
    async getNotificationById(id: number){
        const notification = await fetchWithToken(`/notifications/${id}`, {
            method: "GET"
        });
        return notification;
    }

    // Método para actualizar una notificación
    async updateNotification(id: number, data: UpdateNotificationDto){
        const notification = await fetchWithToken(`/notifications/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data)
        });
        return notification;
    }

    // Método para marcar todas las notificaciones de un usuario como leídas
    async markAllNotificationsAsRead(userId: number){
        const notifications = await fetchWithToken(`/notifications/markAllAsRead/${userId}`, {
            method: "PATCH"
        });
        return notifications;
    }

    // Método para eliminar una notificación
    async deleteNotification(id: number){
        const notification = await fetchWithToken(`/notifications/${id}`, {
            method: "DELETE"
        });
        return notification;
    }
}