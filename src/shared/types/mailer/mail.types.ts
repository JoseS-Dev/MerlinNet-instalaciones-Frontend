// Se define el type para el esquema de reseteo de contraseña
export interface ResetPasswordSchema {
    email: string;
    token: string;
    newPassword: string;
}

// defino la interfaz para las queris del envio del correo
export interface MailerParams {
    email?: string;
    token?: string;
}