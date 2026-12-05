import type { Material } from "../material/material.types";
import type { Installation } from "../../installations/installation/installation.types";

// Defino la interfaz base para la instalación de materiales
export interface BaseMaterialInstallationDto {
    materialId: number;
    installationId: number;
    quantity: number;
}

// Defino la interfaz para la creación de la instalación de materiales
export interface CreateMaterialInstallationDto extends BaseMaterialInstallationDto {}

// Defino la interfaz para la actualización de la instalación de materiales
export interface UpdateMaterialInstallationDto extends Partial<BaseMaterialInstallationDto> {}

// Defino la respuesta de la API para obtener los datos de una instalación de materiales
export interface MaterialInstallation extends BaseMaterialInstallationDto {
    id: number;
    material?: Material | null;
    installation: Installation | null;
    createdAt: string;
    updatedAt: string;
}