import { Navigate, Outlet, useLocation } from "react-router-dom";
import type { ProtectedRouteProps } from "@/shared/types";
import { useAuth } from "./providers/AuthProvider";
import { ClipLoader } from "react-spinners";
import { getHomePath } from "@/shared/lib/function";

export function ProtectedRoute({ allowedRoles, redirectTo = '/login' }: ProtectedRouteProps) {
    const { user, isLoading } = useAuth()
    const location = useLocation()

    // Se conserva la ruta para volver a ella despues de iniciar sesion
    const loginPath = `${redirectTo}?next=${encodeURIComponent(location.pathname + location.search)}`

    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <ClipLoader color="FBFBF9" size={75} loading aria-label="Loading" />
            </div>
        )
    }

    if (!user) {
        return <Navigate to={loginPath} replace />
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to={getHomePath(user.role, null)} replace />
    }

    return <Outlet />
}