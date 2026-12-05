// Defino la interfaz base de los equipos
export interface BaseEquipmentDto {
    nameTeam: string;
    descriptionTeam?: string;
}

// Defino la interfaz para la creación de un equipo
export interface CreateEquipmentDto extends BaseEquipmentDto {
    technicianIds?: number[]
}

// Defino la interfaz para la actualización de un equipo
export interface UpdateEquipmentDto extends Partial<BaseEquipmentDto> {}

// Defino la respuesta de la API para obtener los datos de un equipo
export interface Equipment extends BaseEquipmentDto {
    id: number;
    createdAt: string;
    updatedAt: string;
}