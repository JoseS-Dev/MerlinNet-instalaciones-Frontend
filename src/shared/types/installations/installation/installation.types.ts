import { InstallationStatus, InstallationType } from '@/shared/config/enum';
import type { Equipment } from '../../teams/equipments/equipment.types';
import type { CreateClientDto, Client } from '../../sales/client/client.types';
import type { Sale } from '../../sales/sale/sale.types';
import type { Subscription } from '../../subscription/subscription.types';
import type { CreateAddressDto, Address } from '../address/address.types';
import type { CreateTechnicalDataDto, TechnicalData } from '../technical-data/technical-data.types';

// Defino la interfaz base de una instalación
export interface BaseInstallationDto {
   subscriptionPlanId?: number;
   teamId: number;
   saleId?: number;
   clientId?: number;
   addressId?: number;
   dateOfInstallation: string;
   geolocationLatitude?: string;
   geolocationLongitude?: string;
   typeOfInstallation: InstallationType;
}

// Defino la interfaz para la creación de una instalación
export interface CreateInstallationDto extends BaseInstallationDto {
   client?: CreateClientDto;
   address?: CreateAddressDto;
   technicalData?: CreateTechnicalDataDto;
}

// Defino la interfaz para la actualización de una instalación
export interface UpdateInstallationDto extends Partial<BaseInstallationDto> {
    address?: CreateAddressDto;
    client?: CreateClientDto;
    technicalData?: CreateTechnicalDataDto;
    status?: InstallationStatus;
}

// Defino la relación entre una instalación y un material utilizado
export interface InstallationMaterial {
    id: number;
    installationId: number;
    materialId: number;
    quantity: number;
    material?: {
        id: number;
        name: string;
        unit?: string | null;
    } | null;
}

// Defino la respuesta de la API para obtener los datos de una instalación
export interface Installation extends BaseInstallationDto {
    id: number;
    status: InstallationStatus;
    team?: Equipment | null;
    client?: Client | null;
    sale?: Sale | null;
    subscriptionPlan?: Subscription | null;
    address?: Address | null;
    technicalData?: TechnicalData | null;
    installationMaterials?: InstallationMaterial[] | null;
    createdAt: string;
    updatedAt: string;
}