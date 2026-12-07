import { Landing, Legal } from "@/features/static/pages";
import { NotFound } from "@/components/common/404";
import { Login, Register, Verify, Change, Forgot } from "@/features/auth/pages";

// Rutas de la web
export const routesConfig = [
    {path: '/', element: <Landing />},
    {path: "/terminos", element: <Legal slug="terminos-y-condiciones"/>},
    {path: "/politicas", element: <Legal slug="politicas-de-privacidad"/>},

    {path: '/login', element: <Login />},
    {path: '/registro', element: <Register />},
    // Enlace de invitación: el código llega en la URL y valida solo
    {path: '/validar-invitacion', element: <Register />},
    {path: '/verificar-cuenta', element: <Verify />},
    {path: '/cambiar-contraseña', element: <Change />},
    {path: '/recuperar-contraseña', element: <Forgot />},

    {path: '*', element: <NotFound />},
]