import type { User } from "../../auth";
import { SaleStatus } from "@/shared/config/enum";
import type { Address, CreateAddressDto } from "../../installations";
import type { Client, CreateClientDto } from "../client/client.types";
import type { Subscription } from "../../subscription/subscription.types";
import type { PaginationParams } from "../../api/api.types";

// Parámetros de paginación de ventas: el backend filtra por estado de venta
export interface SalePaginationParams extends Omit<PaginationParams, "status"> {
    status?: SaleStatus;
}


// Defino la interfaz de creación para las ventas
export interface BaseSaleDto {
    subscriptionPlanId: number;
    sellerId: number;
    clientId?: number;
    addressId?: number;
    dateOfSale: string;
    geolocationLatitude?: number;
    geolocationLongitude?: number;
}

// Defino la interfaz para la creación de una venta
export interface CreateSaleDto extends BaseSaleDto {
    client?: CreateClientDto;
    address?: CreateAddressDto;
}

// Defino la interfaz para la actualización de una venta
export interface UpdateSaleDto extends Partial<CreateSaleDto> {
    status?: SaleStatus;
}

// Defino la respuesta de la API para obtener los datos de una venta
export interface Sale extends BaseSaleDto {
    id: number;
    status: SaleStatus;
    subscriptionPlan?: Subscription | null;
    seller?: User | null;
    client?: Client | null;
    address?: Address | null;
}

