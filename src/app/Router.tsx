import { Landing, Legal } from "@/features/static/pages";
import { Login, Register, Verify, Change, Forgot } from "@/features/auth/pages";

// Rutas de la web
export const routesConfig = [
    {path: '/', element: <Landing />},
    {path: "/terminos", element: <Legal slug="terminos-y-condiciones"/>},
    {path: "/politicas", element: <Legal slug="politicas-de-privacidad"/>},

    {path: '/login', element: <Login />},
    {path: '/registro', element: <Register />},
    {path: '/verificar-cuenta', element: <Verify />},
    {path: '/cambiar-contraseña', element: <Change />},
    {path: '/recuperar-contraseña', element: <Forgot />},
]