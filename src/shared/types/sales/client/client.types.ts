// Defino la interfaz para la creación de un cliente (datos Personales)
export interface CreateClientDto {
    nameClient: string;
    identificationClient: string;
    urlIdentificationClient?: string;
    emailClient: string;
    dateOfBirth: string;
    mainPhoneNumber: string;
    secondaryPhoneNumber?: string;
}

// Defino la interfaz para la actualización de un cliente
export interface UpdateClientDto extends Partial<CreateClientDto> {}

// Defino la respuesta de la API para obtener los datos de un cliente
export interface Client extends CreateClientDto {
    id: number;
    createdAt: string;
    updatedAt: string;
}