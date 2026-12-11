import { lazy, Suspense } from "react";
import { UserRole } from "@/shared/config/enum";
import { ProtectedRoute } from "./ProtectedRoute";
import { Loader } from "@/components/common/Loader";

const withSuspense = (element: React.ReactNode) => (
    <Suspense fallback={<Loader />}>{element}</Suspense>
);

// Vistas estáticas
const Landing = lazy(() => import("@/features/static/pages").then(m => ({ default: m.Landing })));
const Legal = lazy(() => import("@/features/static/pages").then(m => ({ default: m.Legal })));

// Vista de Error 404
const NotFound = lazy(() => import("@/components/common/404").then(m => ({ default: m.NotFound })));

// Vistas de autenticación
const Login = lazy(() => import("@/features/auth/pages").then(m => ({ default: m.Login })));
const Register = lazy(() => import("@/features/auth/pages").then(m => ({ default: m.Register })));
const Verify = lazy(() => import("@/features/auth/pages").then(m => ({ default: m.Verify })));
const Change = lazy(() => import("@/features/auth/pages").then(m => ({ default: m.Change })));
const Forgot = lazy(() => import("@/features/auth/pages").then(m => ({ default: m.Forgot })));

// Vistas de Administrador
const AdminHome = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminHome })));
const AdminMaterial = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminMaterial })));
const AdminInvitation = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminInvitation })));
const AdminProfile = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminProfile })));
const AdminSubscription = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminSubscription })));
const AdminTeam = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminTeam })));
const AdminUsers = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminUsers })));
const AdminNotifications = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminNotifications })));
const AdminInstallations = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminInstallations })));

// Vistas de Técnico
const TechnicalHome = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalHome })));
const TechnicalProfile = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalProfile })));
const TechnicalNotifications = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalNotifications })));
const TechnicalInstallation = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalInstallation })));
const TechnicalTeam = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalTeam })));

// Vistas de Instalaciones
const NewInstallations = lazy(() => import("@/features/installations/pages").then(m => ({ default: m.NewInstallations })));
const EditInstallations = lazy(() => import("@/features/installations/pages").then(m => ({ default: m.EditInstallations })));

// Rutas de la web
export const routesConfig = [
    {path: "/", element: withSuspense(<Landing />)},
    {path: "/terminos", element: withSuspense(<Legal slug="terminos-y-condiciones"/>)},
    {path: "/politicas", element: withSuspense(<Legal slug="politicas-de-privacidad"/>)},

    {path: "/login", element: withSuspense(<Login />)},
    {path: "/registro", element: withSuspense(<Register />)},
    // Enlace de invitación: el código llega en la URL y valida solo
    {path: "/validar-invitacion", element: withSuspense(<Register />)},
    {path: "/verificar-cuenta", element: withSuspense(<Verify />)},
    {path: "/cambiar-contraseña", element: withSuspense(<Change />)},
    {path: "/recuperar-contraseña", element: withSuspense(<Forgot />)},

    // Vistas del panel de administración
    {
        element: <ProtectedRoute allowedRoles={[UserRole.Administrador]}/>,
        children: [
            {path: "/admin/inicio", element: withSuspense(<AdminHome />)},
            {path: "/admin/materiales", element: withSuspense(<AdminMaterial />)},
            {path: "/admin/instalaciones", element: withSuspense(<AdminInstallations />)},
            {path: "/admin/invitaciones", element: withSuspense(<AdminInvitation />)},
            {path: "/admin/perfil", element: withSuspense(<AdminProfile />)},
            {path: "/admin/suscripciones", element: withSuspense(<AdminSubscription />)},
            {path: "/admin/equipos", element: withSuspense(<AdminTeam />)},
            {path: "/admin/usuarios", element: withSuspense(<AdminUsers />)},
            {path: "/admin/notificaciones", element: withSuspense(<AdminNotifications />)},
            {path: "/admin/instalaciones/nueva", element: withSuspense(<NewInstallations />)},
            {path: "/admin/instalaciones/editar/:id", element: withSuspense(<EditInstallations />)},
        ]
    },

    // Vista del panel técnico
    {
        element: <ProtectedRoute allowedRoles={[UserRole.Usuario]}/>,
        children: [
            {path: "/technical/inicio", element: withSuspense(<TechnicalHome />)},
            {path: "/technical/perfil", element: withSuspense(<TechnicalProfile />)},
            {path: "/technical/instalaciones/nueva", element: withSuspense(<NewInstallations />)},
            {path: "/technical/instalaciones/editar/:id", element: withSuspense(<EditInstallations />)},
            {path: "/technical/notificaciones", element: withSuspense(<TechnicalNotifications />)},
            {path: "/technical/instalaciones", element: withSuspense(<TechnicalInstallation />)},
            {path: "/technical/equipos", element: withSuspense(<TechnicalTeam />)},
        ]
    },

    {path: "*", element: withSuspense(<NotFound />)},
];