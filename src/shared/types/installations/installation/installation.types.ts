import { InstallationType } from '@/shared/config/enum';
import type { Equipment } from '../../teams/equipments/equipment.types';
import type { CreateAddressDto, Address } from '../address/address.types';
import type { CreateTechnicalDataDto, TechnicalData } from '../technical-data/technical-data.types';

// Defino la interfaz base de una instalación
export interface BaseInstallationDto {
   subscriptionPlanId?: number;
   teamId: number;
   nameClient: string;
   identificationClient: string;
   urlIdentificationClient?: string;
   emailClient: string;
   dateOfBirth: string;
   mainPhoneNumber: string;
   secondaryPhoneNumber?: string;
   dateOfInstallation: string;
   hourOfInstallation?: string;
   geoLocationLatitude?: string;
   geoLocationLongitude?: string;
   typeInstallation: InstallationType;
}

// Defino la interfaz para la creación de una instalación
export interface CreateInstallationDto extends BaseInstallationDto {
   address?: CreateAddressDto;
   technicalData?: CreateTechnicalDataDto;
}

// Defino la interfaz para la actualización de una instalación
export interface UpdateInstallationDto extends Partial<BaseInstallationDto> {
    address?: CreateAddressDto;
    technicalData?: CreateTechnicalDataDto;
}

// Defino la respuesta de la API para obtener los datos de una instalación
export interface Installation extends BaseInstallationDto {
    id: number;
    team?: Equipment | null;
    address?: Address | null;
    technicalData?: TechnicalData | null;
    createdAt: string;
    updatedAt: string;
}