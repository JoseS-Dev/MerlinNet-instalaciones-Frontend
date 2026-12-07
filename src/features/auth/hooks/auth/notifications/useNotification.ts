import { useState, useCallback } from 'react';
import { NotificationService } from '@/features/auth/api/auth/notifications/notification.api';
import type { 
    CreateNotificationDto, 
    UpdateNotificationDto, 
    Notification,
    PaginationParams,
    ApiResponse 
} from '@/shared/types';

const notificationService = new NotificationService();

// Hook personalizado para manejar notificaciones
export function useNotification(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);

    // Función para crear una nueva notificación
    const createNotification = useCallback(async (data: CreateNotificationDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Notification> = await notificationService.createNotification(data);
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al crear la notificación");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para obtener todas las notificaciones de un usuario
    const getAllNotifications = useCallback(async (userId: number, params: PaginationParams = {page: 1, limit: 10}) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Notification[]> = await notificationService.getAllNotifications(userId, params);
            setNotifications(response.data || []);
            setTotalPages(response.meta?.totalPages || 0);
        }
        catch{
            setError("Error al obtener las notificaciones");
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para obtener una notificación por su ID
    const getNotificationById = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Notification> = await notificationService.getNotificationById(id);
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al obtener la notificación");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para actualizar una notificación
    const updateNotification = useCallback(async (id: number, data: UpdateNotificationDto) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Notification> = await notificationService.updateNotification(id, data);
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al actualizar la notificación");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para marcar todas las notificaciones de un usuario como leídas
    const markAllNotificationsAsRead = useCallback(async (userId: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<Notification[]> = await notificationService.markAllNotificationsAsRead(userId);
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al marcar todas las notificaciones como leídas");
            return {success: false, data: null}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para eliminar una notificación
    const deleteNotification = useCallback(async (id: number) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await notificationService.deleteNotification(id);
            return {success: response.success}
        }
        catch{
            setError("Error al eliminar la notificación");
            return {success: false}
        }
        finally{
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        notifications,
        setNotifications,
        totalPages,
        createNotification,
        getAllNotifications,
        getNotificationById,
        updateNotification,
        markAllNotificationsAsRead,
        deleteNotification
    }
}