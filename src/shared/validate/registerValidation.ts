import type { CreateUserBaseDto, CreateUserAdminDto } from "../types"

export type validationError<T> = Partial<Record<keyof T, string>>

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// La cédula se normaliza a mayúsculas antes de validar
export const IDENTIFICATION_REGEX = /^[VEJPG]-?\d{6,10}$/
export const PHONE_REGEX = /^\+(?:[0-9] ?){6,14}[0-9]$/

// El backend acepta hasta 2 decimales en el tramo del drop
export const DROP_REGEX = /^\d+(\.\d{1,2})?$/

export const validateCreateUserInternal = (data: CreateUserBaseDto): validationError<CreateUserBaseDto> => {
    const errors: validationError<CreateUserBaseDto> = {}

    if(!data.firstName){
        errors.firstName = "El nombre es obligatorio"
    } else if(data.firstName.length < 2){
        errors.firstName = "El nombre debe tener al menos 2 caracteres"
    }

    if(!data.lastName){
        errors.lastName = "El apellido es obligatorio"
    }
    else if(data.lastName.length < 2){
        errors.lastName = "El apellido debe tener al menos 2 caracteres"
    }

    if(!data.email){
        errors.email = "El correo electrónico es obligatorio"
    }
    else if(!EMAIL_REGEX.test(data.email)){
        errors.email = "El correo electrónico no es válido"
    }

    if(!data.password){
        errors.password = "La contraseña es obligatoria"
    }
    else if(data.password.length < 8){
        errors.password = "La contraseña debe tener al menos 8 caracteres"
    }

    return errors
}

export const validateCreateUserAdmin = (data: CreateUserAdminDto): validationError<CreateUserAdminDto> => {
    const errors: validationError<CreateUserAdminDto> = {}

    if(!data.firstName){
        errors.firstName = "El nombre es obligatorio"
    }
    else if(data.firstName.length < 2){
        errors.firstName = "El nombre debe tener al menos 2 caracteres"
    }

    if(!data.lastName){
        errors.lastName = "El apellido es obligatorio"
    }
    else if(data.lastName.length < 2){
        errors.lastName = "El apellido debe tener al menos 2 caracteres"
    }

    if(!data.email){
        errors.email = "El correo electrónico es obligatorio"
    }
    else if(!EMAIL_REGEX.test(data.email)){
        errors.email = "El correo electrónico no es válido"
    }


    if(data.phone && data.phone.length < 12){
        errors.phone = "El número de teléfono debe tener al menos 12 caracteres"
    }

    return errors
}


export const hasValidationErrors = <T extends Record<string, unknown>>(errors: validationError<T>): boolean => {
    return Object.keys(errors).length > 0
}