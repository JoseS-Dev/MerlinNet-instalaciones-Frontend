// Defino la interfaz base para los materiales
export interface BaseMaterialDto {
    name: string;
    // Se acepta `null` para poder vaciar el campo al actualizar un material
    description?: string | null;
    unit?: string | null;
}

// Defino la interfaz para la creación de los materiales
export interface CreateMaterialDto extends BaseMaterialDto {}

// Defino la interfaz para la actualización de los materiales
export interface UpdatedMaterialDto extends Partial<BaseMaterialDto>{}

// Defino la respuesta de la API para obtener los datos de un material
export interface Material extends BaseMaterialDto {
    id: number;
    createdAt: string;
    updatedAt: string;
}