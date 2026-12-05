// Defino la interfaz base de los datos tencicos de las instalaciones
export interface BaseTechnicalDataDto {
    installationId: number;
    feederType?: string;
    bufferType?: string;
    napPort?: string;
    napCode?: string;
    napValue?: string;
    onuSerial?: string;
    receiverValue?: string;
    dropStart?: string
    dropEnd?: string;
    urlsArchives?: string[];
}

// Defino la interfaz para la creación de los datos técnicos de una instalación
export interface CreateTechnicalDataDto extends Omit<BaseTechnicalDataDto, 'installationId'> {}

// Defino la interfaz para la actualización de los datos técnicos de una instalación
export interface UpdateTechnicalDataDto extends Partial<BaseTechnicalDataDto> {}

// Defino la respuesta de la API para obtener los datos técnicos de una instalación
export interface TechnicalData extends BaseTechnicalDataDto {
    id: number;
    createdAt: string;
    updatedAt: string;
}