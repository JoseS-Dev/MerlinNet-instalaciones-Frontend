import { PlanType } from "@/shared/config/enum";

// Defino la interfaz base de la subscription
export interface BaseSubscriptionDto {
    name: string;
    description?: string | null;
    price: number;
    durationInDays: number;
    typeSubscription: PlanType;
}

// Defino la interfaz para la creación de una subscription
export interface CreateSubscriptionDto extends BaseSubscriptionDto {}

// Defino la interfaz para la actualización de una subscription
export interface UpdateSubscriptionDto extends Partial<BaseSubscriptionDto> {}

// Defino la respuesta de la API para obtener los datos de una subscription
export interface Subscription extends BaseSubscriptionDto {
    id: number;
    createdAt: string;
    updatedAt: string;
}
