import { NotificationType } from '@/shared/config/enum';

// Defino la interfaz base de las notificaciones
export interface BaseNotificationDto {
    userId: number;
    titleNotification: string;
    messageNotification: string;
    typeNotification: NotificationType;
}

// Defino la interfaz para la creación de una notificatión
export interface CreateNotificationDto extends Omit<BaseNotificationDto, 'isRead'> {}

// Defino la interfaz para la actualización de una notificación
export interface UpdateNotificationDto extends Partial<BaseNotificationDto> {
    isRead?: boolean;
}

// Defino la respuesta de la API para obtener los datos de una notificación
export interface Notification extends BaseNotificationDto {
    id: number;
    isRead: boolean;
    createdAt: string;
    updatedAt: string;
}