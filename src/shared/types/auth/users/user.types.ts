import { UserRole } from '@/shared/config/enum';

// Defino la interfaz base de los datos de los usuarios
export interface BaseUserDto {
    role: UserRole;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string | null;
    verified: boolean;
}

// Defino la interfaz para la creación de los usuarios bases
export interface CreateUserBaseDto extends Omit<BaseUserDto, 'role' | 'verified'> {
    invitationCode: string;
}

// Defino la interfaz para la creación de los usuarios admin
export interface CreateUserAdminDto extends BaseUserDto {}

// Defino la interfaz para la actualización de los usuarios
export interface UpdateUserDto extends Partial<BaseUserDto> {}

// Defino la respuesta de la API para obtener los datos de un usuario
export interface User extends Omit<BaseUserDto, 'password'> {
    id: number;
    createdAt: string;
    updatedAt: string;
}