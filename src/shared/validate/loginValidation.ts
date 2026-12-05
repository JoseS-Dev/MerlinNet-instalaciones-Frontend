import type { validationError } from "./registerValidation";
import type { LoginUserType } from "../types";
import { EMAIL_REGEX } from "./registerValidation";

export const validateLoginUser = (data: LoginUserType): validationError<LoginUserType> => {
    const errors: validationError<LoginUserType> = {}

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