import { lazy, Suspense } from "react";
import type { SeoMeta, SeoRouteNode } from "@/shared/seo/seo";
import { UserRole } from "@/shared/config/enum";
import { ProtectedRoute } from "./ProtectedRoute";
import { Loader } from "@/components/common/Loader";

export type AppRouteMeta = SeoMeta;

export interface AppRouteConfig
    extends Omit<SeoRouteNode, "meta" | "children"> {
    element: React.ReactNode;
    meta?: AppRouteMeta;
    children?: AppRouteConfig[];
}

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
const AdminSales = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminSales })));
const AdminClients = lazy(() => import("@/features/admin/pages").then(m => ({ default: m.AdminClients })));

// Vistas de Técnico
const TechnicalHome = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalHome })));
const TechnicalProfile = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalProfile })));
const TechnicalNotifications = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalNotifications })));
const TechnicalInstallation = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalInstallation })));
const TechnicalTeam = lazy(() => import("@/features/technical/pages").then(m => ({ default: m.TechnicalTeam })));

// Vistas de Instalaciones
const NewInstallations = lazy(() => import("@/features/installations/pages").then(m => ({ default: m.NewInstallations })));
const EditInstallations = lazy(() => import("@/features/installations/pages").then(m => ({ default: m.EditInstallations })));

// Vistas de Vendedor
const SellerHome = lazy(() => import("@/features/seller/pages").then(m => ({ default: m.SellerHome })));
const SellerProfile = lazy(() => import("@/features/seller/pages").then(m => ({ default: m.SellerProfile })));
const SellerSales = lazy(() => import("@/features/seller/pages").then(m => ({ default: m.SellerSales })));
const SellerNotifications = lazy(() => import("@/features/seller/pages").then(m => ({ default: m.SellerNotifications })));
const NewSale = lazy(() => import("@/features/seller/pages").then(m => ({ default: m.NewSale })));
const EditSale = lazy(() => import("@/features/seller/pages").then(m => ({ default: m.EditSale })));
const SellerClients = lazy(() => import("@/features/seller/pages").then(m => ({ default: m.SellerClients })));

// Rutas de la web
export const routesConfig: AppRouteConfig[] = [
    {
        path: "/",
        element: withSuspense(<Landing />),
        meta: {
            title: "MerlinNet - Instalaciones",
            description: "Gestión y servicios de instalación profesional con MerlinNet.",
        },
    },
    {
        path: "/terminos",
        element: withSuspense(<Legal slug="terminos-y-condiciones"/>),
        meta: {
            title: "Términos y Condiciones | MerlinNet",
            description: "Términos y condiciones de uso de MerlinNet.",
        },
    },
    {
        path: "/politicas",
        element: withSuspense(<Legal slug="politicas-de-privacidad"/>),
        meta: {
            title: "Política de Privacidad | MerlinNet",
            description: "Política de privacidad y protección de datos de MerlinNet.",
        },
    },

    {
        path: "/login",
        element: withSuspense(<Login />),
        meta: { title: "Iniciar sesión | MerlinNet", noindex: true },
    },
    {
        path: "/registro",
        element: withSuspense(<Register />),
        meta: { title: "Crear cuenta | MerlinNet", noindex: true },
    },
    // Enlace de invitación: el código llega en la URL y valida solo
    {
        path: "/validar-invitacion",
        element: withSuspense(<Register />),
        meta: { title: "Validar invitación | MerlinNet", noindex: true },
    },
    {
        path: "/verificar-cuenta",
        element: withSuspense(<Verify />),
        meta: { title: "Verificar cuenta | MerlinNet", noindex: true },
    },
    {
        path: "/cambiar-contraseña",
        element: withSuspense(<Change />),
        meta: { title: "Cambiar contraseña | MerlinNet", noindex: true },
    },
    {
        path: "/recuperar-contraseña",
        element: withSuspense(<Forgot />),
        meta: { title: "Recuperar contraseña | MerlinNet", noindex: true },
    },

    // Vistas del panel de administración
    {
        element: <ProtectedRoute allowedRoles={[UserRole.Administrador]}/>,
        children: [
            {
                path: "/admin/inicio",
                element: withSuspense(<AdminHome />),
                meta: { title: "Inicio Admin | MerlinNet", noindex: true },
            },
            {
                path: "/admin/materiales",
                element: withSuspense(<AdminMaterial />),
                meta: { title: "Materiales | MerlinNet", noindex: true },
            },
            {
                path: "/admin/instalaciones",
                element: withSuspense(<AdminInstallations />),
                meta: { title: "Instalaciones | MerlinNet", noindex: true },
            },
            {
                path: "/admin/invitaciones",
                element: withSuspense(<AdminInvitation />),
                meta: { title: "Invitaciones | MerlinNet", noindex: true },
            },
            {
                path: "/admin/perfil",
                element: withSuspense(<AdminProfile />),
                meta: { title: "Perfil | MerlinNet", noindex: true },
            },
            {
                path: "/admin/suscripciones",
                element: withSuspense(<AdminSubscription />),
                meta: { title: "Suscripciones | MerlinNet", noindex: true },
            },
            {
                path: "/admin/equipos",
                element: withSuspense(<AdminTeam />),
                meta: { title: "Equipos | MerlinNet", noindex: true },
            },
            {
                path: "/admin/usuarios",
                element: withSuspense(<AdminUsers />),
                meta: { title: "Usuarios | MerlinNet", noindex: true },
            },
            {
                path: "/admin/notificaciones",
                element: withSuspense(<AdminNotifications />),
                meta: { title: "Notificaciones | MerlinNet", noindex: true },
            },
            {
                path: "/admin/instalaciones/nueva",
                element: withSuspense(<NewInstallations />),
                meta: { title: "Nueva instalación | MerlinNet", noindex: true },
            },
            {
                path: "/admin/instalaciones/editar/:id",
                element: withSuspense(<EditInstallations />),
                meta: { title: "Editar instalación | MerlinNet", noindex: true },
            },
            {
                path: "/admin/ventas",
                element: withSuspense(<AdminSales />),
                meta: { title: "Ventas | MerlinNet", noindex: true },
            },
            {
                path: "/admin/clientes",
                element: withSuspense(<AdminClients />),
                meta: { title: "Clientes | MerlinNet", noindex: true },
            }
        ]
    },

    // Vista del panel técnico
    {
        element: <ProtectedRoute allowedRoles={[UserRole.Tecnico]}/>,
        children: [
            {
                path: "/technical/inicio",
                element: withSuspense(<TechnicalHome />),
                meta: { title: "Inicio Técnico | MerlinNet", noindex: true },
            },
            {
                path: "/technical/perfil",
                element: withSuspense(<TechnicalProfile />),
                meta: { title: "Perfil Técnico | MerlinNet", noindex: true },
            },
            {
                path: "/technical/instalaciones/nueva",
                element: withSuspense(<NewInstallations />),
                meta: { title: "Nueva instalación | MerlinNet", noindex: true },
            },
            {
                path: "/technical/instalaciones/editar/:id",
                element: withSuspense(<EditInstallations />),
                meta: { title: "Editar instalación | MerlinNet", noindex: true },
            },
            {
                path: "/technical/notificaciones",
                element: withSuspense(<TechnicalNotifications />),
                meta: { title: "Notificaciones | MerlinNet", noindex: true },
            },
            {
                path: "/technical/instalaciones",
                element: withSuspense(<TechnicalInstallation />),
                meta: { title: "Mis instalaciones | MerlinNet", noindex: true },
            },
            {
                path: "/technical/equipos",
                element: withSuspense(<TechnicalTeam />),
                meta: { title: "Equipos | MerlinNet", noindex: true },
            },
        ]
    },

    // Vista del panel vendedor
    {
        element: <ProtectedRoute allowedRoles={[UserRole.Vendedor]}/>,
        children: [
            {
                path: "/seller/inicio",
                element: withSuspense(<SellerHome />),
                meta: { title: "Inicio Vendedor | MerlinNet", noindex: true },
            },
            {
                path: "/seller/perfil",
                element: withSuspense(<SellerProfile />),
                meta: { title: "Perfil Vendedor | MerlinNet", noindex: true },
            },
            {
                path: "/seller/ventas",
                element: withSuspense(<SellerSales />),
                meta: { title: "Ventas Vendedor | MerlinNet", noindex: true },
            },
            {
                path: "/seller/ventas/nueva",
                element: withSuspense(<NewSale />),
                meta: { title: "Nueva venta | MerlinNet", noindex: true },
            },
            {
                path: "/seller/ventas/editar/:id",
                element: withSuspense(<EditSale />),
                meta: { title: "Editar venta | MerlinNet", noindex: true },
            },
            {
                path: "/seller/notificaciones",
                element: withSuspense(<SellerNotifications />),
                meta: { title: "Notificaciones Vendedor | MerlinNet", noindex: true },
            },
            {
                path: "/seller/clientes",
                element: withSuspense(<SellerClients />),
                meta: { title: "Clientes Vendedor | MerlinNet", noindex: true },
            }
        ]
    },

    {
        path: "*",
        element: withSuspense(<NotFound />),
        meta: { title: "Página no encontrada | MerlinNet", noindex: true },
    },
];
