// Defino la interfaz base de los equipos
export interface BaseEquipmentDto {
    nameTeam: string;
    // Se acepta `null` para poder vaciar el campo al actualizar un equipo
    descriptionTeam?: string | null;
}

// Defino la interfaz para la creación de un equipo
export interface CreateEquipmentDto extends BaseEquipmentDto {
    technicianIds?: number[]
}

// Defino la interfaz para la actualización de un equipo
// El backend acepta `technicianIds` para reemplazar los integrantes del equipo
export interface UpdateEquipmentDto extends Partial<BaseEquipmentDto> {
    technicianIds?: number[]
}

// Defino la respuesta de la API para obtener los datos de un equipo
export interface Equipment extends BaseEquipmentDto {
    id: number;
    createdAt: string;
    updatedAt: string;
}
