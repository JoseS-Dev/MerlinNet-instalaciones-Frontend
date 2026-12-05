// Defino la interfaz base de la dirección d euna instalación
export interface BaseAddressDto {
    installationId: number;
    urbanization?: string;
    street?: string;
    houseNumber?: string;
    addressComplete: string;
}

// Defino la interfaz para la creación de una dirección
export interface CreateAddressDto extends Omit<BaseAddressDto, 'installationId'> {}

// Defino la interfaz para la actualización de una dirección
export interface UpdateAddressDto extends Partial<BaseAddressDto> {}

// Defino la respuesta de la API para obtener los datos de una dirección
export interface Address extends BaseAddressDto {
    id: number;
    createdAt: string;
    updatedAt: string;
}