import type { User, LoginUserType } from '@/shared/types';

// Props para el contexto global para la autenticación
export interface AuthContextProps {
    user: User| null;
    accessToken: string | null;
    isLoading: boolean;
    login: (userData: LoginUserType) => Promise<{success: boolean; message?: string}>;
    logout: () => void;
    exitToLanding: () => void;
    refreshUser: () => Promise<void>;
    setUser: React.Dispatch<React.SetStateAction<User | null>>;
}