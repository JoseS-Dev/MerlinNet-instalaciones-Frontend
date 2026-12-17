import { createContext, useContext, useEffect, useCallback } from "react";
import type { Notification } from "@/shared/types";
import { useAuth } from "./AuthProvider";
import {
    useNotificationMutations,
    useNotificationsList,
} from "@/features/auth/hooks/auth/notifications/useNotification";
import { useSocket } from "@/shared/hooks/sockets/useSocket";

const NOTIFICATION_LIMIT = 50;
const NOTIFICATION_PARAMS = { page: 1, limit: NOTIFICATION_LIMIT };

// Defino el tipo del contexto de notificaciones
interface NotificationsContextType {
    notifications: Notification[];
    isLoading: boolean;
    /** Mensaje de error si falló la carga de notificaciones. */
    error: string | null;
    unreadCount: number;
    hasUnread: boolean;
    markAsRead: (notificationId: number) => Promise<boolean>;
    markAllAsRead: () => Promise<boolean>;
    refresh: () => Promise<void>;
}

// Creo el contexto de notificaciones (compartido a nivel de app para consultar el endpoint una sola vez)
const NotificationsContext = createContext<NotificationsContextType | null>(null);

// Defino el proveedor del contexto de notificaciones
export function NotificationsProvider({children}: {children: React.ReactNode}){
    const { user } = useAuth();
    const userId = user?.id;
    const { notifications, loading, error, refetch, setNotifications } = useNotificationsList(userId, NOTIFICATION_PARAMS);
    const { updateNotification, markAllNotificationsAsRead } = useNotificationMutations();

    // Recibe las notificaciones nuevas del socket y las agrega al inicio
    const handleNewNotification = useCallback((newNotification: Notification) => {
        setNotifications((prev) => [newNotification, ...prev]);
    }, [setNotifications]);

    // Un solo socket conectado mientras haya sesión activa
    useSocket(handleNewNotification);

    // Carga las notificaciones del usuario autenticado (solo al montar o al cambiar el usuario)
    const refresh = useCallback(async () => {
        if(!userId) return;
        await refetch();
    }, [userId, refetch]);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    // Marca una notificación como leída en el backend y refleja el cambio en la lista local
    const markAsRead = useCallback(async (notificationId: number) => {
        const response = await updateNotification(notificationId, {isRead: true});
        if(response.success){
            setNotifications((prev) =>
                prev.map((notification) =>
                    notification.id === notificationId
                        ? {...notification, isRead: true}
                        : notification
                )
            );
        }
        return response.success;
    }, [updateNotification, setNotifications]);

    // Marca todas las notificaciones del usuario como leídas y refleja el cambio en la lista local
    const markAllAsRead = useCallback(async () => {
        if(!userId) return false;
        const response = await markAllNotificationsAsRead(userId);
        if(response.success){
            setNotifications((prev) => prev.map((notification) => ({...notification, isRead: true})));
        }
        return response.success;
    }, [userId, markAllNotificationsAsRead, setNotifications]);

    const unreadCount = notifications.filter((notification) => !notification.isRead).length;

    return (
        <NotificationsContext.Provider value={{
            notifications,
            isLoading: loading,
            error,
            unreadCount,
            hasUnread: unreadCount > 0,
            markAsRead,
            markAllAsRead,
            refresh,
        }}>
            {children}
        </NotificationsContext.Provider>
    )
}

// Hook para usar el contexto de notificaciones
export function useNotificationsContext(){
    const context = useContext(NotificationsContext);
    if(!context) throw new Error('El contexto de notificaciones debe ser usado dentro de un NotificationsProvider');
    return context;
}