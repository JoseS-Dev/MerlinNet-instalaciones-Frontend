import type { LoginUserType } from "@/shared/types";
import { fetchWithToken } from "@/shared/lib/function";

// Servicio para consumir el modulo de las sesiones de usuario
export class SessionService {
    // Método para iniciar sesión
    async loginUser(data: LoginUserType){
        const session = await fetchWithToken("/sessions/login", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return session;
    }

    // Método para cerrar sesión
    async logoutUser(){
        const session = await fetchWithToken("/sessions/logout", {
            method: "POST"
        });
        return session;
    }
}