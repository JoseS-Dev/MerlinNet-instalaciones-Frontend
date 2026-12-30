import {createContext, useContext, useState, useEffect, useCallback, useRef} from 'react';
import type { User, LoginUserType, AuthContextProps } from '@/shared/types';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserService } from '@/features/auth/api/auth/users/user.api';
import { useSession } from '@/features/auth/hooks/auth/sessions/useSession';
import {
    clearSession,
    getAccessToken,
    getSessionUser,
    getSessionUserId,
    hasSessionHint,
    refreshSession,
} from '@/shared/lib/session-client';
import { getHomePath, isProtectedPath } from '@/shared/lib/function';


const userService = new UserService();

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(getAccessToken());
    const navigate = useNavigate();
    const location = useLocation();
    const userRef = useRef<User | null>(null);
    const [booting, setBooting] = useState<boolean>(true);
    const bootingRef = useRef<boolean>(false);
    const { loading, setLoading, loginUser, logoutUser } = useSession();
    
    useEffect(() => {
        userRef.current = user;
    }, [user]);

    useEffect(() => {
        const handleUnauthorized = (event: Event) => {
            const customEvent = event as CustomEvent<{next: string}>
            const nextPath = customEvent.detail.next || window.location.pathname;

            // Se limpia estados locales y redirige al login
            setUser(null);
            setAccessToken(null);
            clearSession();

            if(!userRef.current) return;

            navigate(`/login?next=${encodeURIComponent(nextPath)}`, { replace: true });
        }

        window.addEventListener('auth:unauthorized', handleUnauthorized as EventListener);
        return () => {
            window.removeEventListener('auth:unauthorized', handleUnauthorized as EventListener);
        }
    }, [navigate]);

    const loadSession = useCallback(async () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (!hasSessionHint() && !isProtectedPath(window.location.pathname)) {
            setBooting(false);
            return;
        }

        setLoading(true);
        try {
            const refreshToken = await refreshSession();
            const userId = refreshToken ? getSessionUserId() : null;

            if(!userId){
                setUser(null);
                setAccessToken(null);
                clearSession();
                return;
            }

            // Si el refresh ya trae el perfil se evita la segunda petición en cascada.
            const sessionUser = getSessionUser();

            if (sessionUser) {
                setUser(sessionUser);
                setAccessToken(getAccessToken());
                return;
            }

            try{
                const userResponse = await userService.getUserById(userId);
                setUser(userResponse.data ?? null);
            }
            catch{
                setUser(null);
            }
            setAccessToken(getAccessToken());
        }
        finally{
            // Pase lo que pase, el arranque debe terminar para no dejar la UI en espera
            setLoading(false);
            setBooting(false);
        }
    }, [setLoading]);

    // Solo se restaura la sesión una vez al montar el proveedor
    useEffect(() => {
        if(bootingRef.current) return;
        bootingRef.current = true;
        void loadSession();
    }, [loadSession]);

    // Función para iniciar sesión del usuario
    const handleLogin = async (data: LoginUserType): Promise<{success: boolean; message?: string}> => {
        try{
            const response = await loginUser(data);
            if(!response.success || !response.data) throw new Error(response.message ?? "Error al iniciar sesión");
            const userResponse = await userService.getUserById(response.data.userId);
            setUser(userResponse.data);
            setAccessToken(getAccessToken());
            const next = new URLSearchParams(location.search).get("next");
            navigate(getHomePath(userResponse.data.role, next), { replace: true});
            return {success: true};
        }
        catch(error){
            console.error(error);
            const message = error instanceof Error ? error.message : "Error al iniciar sesión";
            return {success: false, message};
        }
    }

    // Función para cerrar sesión del usuario
    const handleLogout = async () => {
        try{
            const response = await logoutUser();
            if(!response.success) throw new Error("Error al cerrar sesión");
        }
        catch(error){
            console.error(error);
        }
        finally{
            setUser(null);
            setAccessToken(null);
            clearSession();
            navigate(`/login`);
        }
    }

    // Función para salir a la landing page sin cerrar sesión
    const exitToLanding = () => {
        navigate(`/`);
    }

    // Función para refrescar la información del usuario
    const refreshUser = async () => {
        if(!user) return;
        try{
            const userResponse = await userService.getUserById(user.id);
            setUser(userResponse.data ?? null);
        }
        catch(error){
            console.error(error);
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                isLoading: booting || loading,
                login: handleLogin,
                logout: handleLogout,
                exitToLanding,
                refreshUser,
                setUser
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) throw new Error('El contexto de autenticación debe ser usado dentro de un AuthProvider');
    return context;
}