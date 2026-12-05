import type { User } from "../../auth";
import type { Equipment } from "../equipments/equipment.types";

// Defino la base de la relación equipos y usuarios
export interface BaseEquipmentUserDto {
    technicianEquipmentId: number;
    userId: number;
}

// Defino la interfaz para la creación de la relación equipos y usuarios
export interface CreateEquipmentUserDto extends BaseEquipmentUserDto {}

// Defino la interfaz para la respuesta de la API para obtener los datos de la relación equipos y usuarios
export interface EquipmentUser extends BaseEquipmentUserDto {
    id: number;
    user: User;
    technicianEquipment: Equipment;
    createdAt: string;
    updatedAt: string;
}

