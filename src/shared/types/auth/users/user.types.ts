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
// El backend exige `password` en el DTO aunque luego genera una temporal;
// `verified` no forma parte del DTO y el whitelist lo rechazaría.
export interface CreateUserAdminDto extends Omit<BaseUserDto, 'verified'> {}

// Defino la interfaz para la actualización de los usuarios
export interface UpdateUserDto extends Partial<BaseUserDto> {}

// Defino la respuesta de la API para obtener los datos de un usuario
export interface User extends Omit<BaseUserDto, 'password'> {
    id: number;
    createdAt: string;
    updatedAt: string;
}