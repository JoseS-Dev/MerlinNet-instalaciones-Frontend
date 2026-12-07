import {useState, useCallback} from 'react';
import { SessionService } from '@/features/auth/api/auth/sessions/session.api';
import { clearSession, setAccessToken } from '@/shared/lib/session-client';
import type {
    LoginUserType,
    ApiResponse
} from '@/shared/types';

const sessionService = new SessionService();

// Hook personalizado para manejar sesiones de usuario
export function useSession(){
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Método para iniciar sesión de usuario
    const loginUser = useCallback(async (data: LoginUserType) => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<{accessToken: string, userId: number}> = await sessionService.loginUser(data);
            // El token solo vive en memoria, el navegador lo conserva en la cookie httpOnly
            setAccessToken(response.data.accessToken);
            return {success: response.success, data: response.data, message: response.message}
        }
        catch(e){
            // Se conserva el mensaje del backend (p. ej. "Usuario no verificado")
            const message = e instanceof Error ? e.message : "Error al iniciar sesión";
            setError(message);
            return {success: false, data: null, message}
        }
        finally{
            setLoading(false);
        }
    }, []);

    // Método para cerrar sesión de usuario
    const logoutUser = useCallback(async () => {
        try{
            setLoading(true);
            setError(null);
            const response: ApiResponse<null> = await sessionService.logoutUser();
            return {success: response.success, data: response.data}
        }
        catch{
            setError("Error al cerrar sesión");
            return {success: false, data: null}
        }
        finally{
            // El backend revoca la sesión y limpia las cookies
            clearSession();
            setLoading(false);
        }
    }, []);

    return {
        loading,
        setLoading,
        error,
        loginUser,
        logoutUser,
    }
    
}