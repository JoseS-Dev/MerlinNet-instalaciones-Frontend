import { fetchWithToken } from "@/shared/lib/function";
import type  { MailerParams, ResetPasswordSchema } from "@/shared/types";

// Defino el servicio para el manejo de solicitudes del envio de correos
export class MailerServices {
    // Método para enviar el correo de bienvenida al usuario
    async sendWelcomeEmail(param: MailerParams){
        const queryParams = new URLSearchParams();
        if(param.email) queryParams.append('email', param.email);
        if(param.token) queryParams.append('token', param.token);

        const queryString = queryParams.toString();
        const email = await fetchWithToken(`/mailer/welcome?${queryString}`, {
            method: 'POST'
        })
        return email
    }

    // Método para enviar el correo de olvido de contraseña
    async sendForgotPasswordEmail(email: string){
        const forgotPassword = await fetchWithToken('/mailer/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email })
        })
        return forgotPassword
    }

    // Método para enviar el correo de reseteo de contraseña
    async sendResetPasswordEmail(data: ResetPasswordSchema){
        const resetPassword = await fetchWithToken('/mailer/reset-password', {
            method: 'POST',
            body: JSON.stringify(data)
        })
        return resetPassword
    }

    // Método para enviar el correo de establecimiento de nueva contraseña
    async sendSetPasswordEmail(data: ResetPasswordSchema){
        const setPassword = await fetchWithToken('/mailer/set-password', {
            method: 'POST',
            body: JSON.stringify(data)
        })
        return setPassword
    }
}