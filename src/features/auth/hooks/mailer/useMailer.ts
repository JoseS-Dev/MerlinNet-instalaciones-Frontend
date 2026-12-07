import {useState, useCallback} from 'react';
import { MailerServices } from '@/features/auth/api/mailer/mail.api';
import type { 
    MailerParams,
    ResetPasswordSchema,
    ApiResponse 
} from '@/shared/types';

const mailerService = new MailerServices();

// Hook personalizado para el envio de correos
export function useMailer(){
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Método para enviar el correo de bienvenida
    const sendWelcomeEmail = useCallback(async (param: MailerParams) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await mailerService.sendWelcomeEmail(param);
            return {success: response.success, data: response.data, message: response.message};
        }
        catch (e) {
            const message = e instanceof Error ? e.message : 'Error al enviar el correo de bienvenida';
            setError(message);
            return {success: false, data: null, message};
        }
        finally {
            setLoading(false);
        }
    }, []);

    // Método para enviar el correo de olvido de contraseña
    const sendForgotPasswordEmail = useCallback(async (email: string) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await mailerService.sendForgotPasswordEmail(email);
            return {success: response.success, data: response.data, message: response.message};
        }
        catch (e) {
            const message = e instanceof Error ? e.message : 'Error al enviar el correo de recuperación';
            setError(message);
            return {success: false, data: null, message};
        }
        finally {
            setLoading(false);
        }
    }, []);

    // Método para enviar el correo de reseteo de contraseña
    const sendResetPasswordEmail = useCallback(async (data: ResetPasswordSchema) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await mailerService.sendResetPasswordEmail(data);
            return {success: response.success, data: response.data, message: response.message};
        }
        catch (e) {
            const message = e instanceof Error ? e.message : 'Error al enviar el correo de reseteo de contraseña';
            setError(message);
            return {success: false, data: null, message};
        }
        finally {
            setLoading(false);
        }
    }, []);

    // Método para enviar el correo de establecimiento de nueva contraseña
    const sendSetPasswordEmail = useCallback(async (data: ResetPasswordSchema) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await mailerService.sendSetPasswordEmail(data);
            return {success: response.success, data: response.data, message: response.message};
        }
        catch (e) {
            const message = e instanceof Error ? e.message : 'Error al enviar el correo de establecimiento de contraseña';
            setError(message);
            return {success: false, data: null, message};
        }
        finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        sendWelcomeEmail,
        sendForgotPasswordEmail,
        sendResetPasswordEmail,
        sendSetPasswordEmail
    }
}