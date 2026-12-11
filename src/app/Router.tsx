import { Landing, Legal } from "@/features/static/pages";
import { NotFound } from "@/components/common/404";
import { 
    Login, 
    Register, 
    Verify, 
    Change, 
    Forgot 
} from "@/features/auth/pages";
import {
    AdminHome,
    AdminMaterial,
    AdminInvitation,
    AdminProfile,
    AdminSubscription,
    AdminTeam,
    AdminUsers,
    AdminNotifications,
    AdminInstallations
} from "@/features/admin/pages";
import {
    TechnicalHome,
    TechnicalProfile,
    TechnicalNotifications,
    TechnicalInstallation,
    TechnicalTeam
} from "@/features/technical/pages";
import {
    NewInstallations,
    EditInstallations
 } from "@/features/installations/pages";
import { ProtectedRoute } from "./ProtectedRoute";
import { UserRole } from "@/shared/config/enum";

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

    {
        element: <ProtectedRoute allowedRoles={[UserRole.Administrador]}/>,
        children: [
            {path: '/admin/materiales', element: <AdminMaterial />},
            {path: '/admin/invitaciones', element: <AdminInvitation />},
            {path: '/admin/perfil', element: <AdminProfile />},
            {path: '/admin/suscripciones', element: <AdminSubscription />},
            {path: '/admin/equipos', element: <AdminTeam />},
            {path: '/admin/usuarios', element: <AdminUsers />},
            {path: '/admin/notificaciones', element: <AdminNotifications />},
            {path: '/admin/instalaciones/nueva', element: <NewInstallations />},
        ]
    },

    {path: '/admin/instalaciones/editar/:id', element: <EditInstallations />},

    // Vistas del panel de administración
    {path: '/admin/inicio', element: <AdminHome />},
    {path: '/admin/instalaciones', element: <AdminInstallations />},

    // Vista del panel técnico
    {path: '/technical/inicio', element: <TechnicalHome />},
    {path: '/technical/perfil', element: <TechnicalProfile />},
    {path: '/technical/notificaciones', element: <TechnicalNotifications />},
    {path: '/technical/instalaciones', element: <TechnicalInstallation />},
    {path: '/technical/equipos', element: <TechnicalTeam />},

    {path: '*', element: <NotFound />},
]