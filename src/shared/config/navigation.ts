import type { LucideIcon } from "lucide-react"
import { 
    Home,
    User,
    UserGroup,
    UsersRound,
    MoundShovel,
    Rss,
    Mails,
    Hammer,
    DollarSign,
    Users
} from "lucide-react"
import { UserRole } from "./enum"

// Ruta del acceso de clientes
export const loginPath = '/login'

// Rutas base de cada panel; evita repetir ternarios por rol en la UI
export const ROLE_PATHS: Record<UserRole, { home: string; notifications: string; profile: string }> = {
    [UserRole.Administrador]: {
        home: '/admin/inicio',
        notifications: '/admin/notificaciones',
        profile: '/admin/perfil',
    },
    [UserRole.Tecnico]: {
        home: '/technical/inicio',
        notifications: '/technical/notificaciones',
        profile: '/technical/perfil',
    },
    [UserRole.Vendedor]: {
        home: '/seller/inicio',
        notifications: '/seller/notificaciones',
        profile: '/seller/perfil',
    },
}

// Links de las paginas de la landing page
export const landingLinks = [
    {path: '/#home', name: 'Inicio'},
    {path: '/#beneficios', name: 'Beneficios'},
    {path: '/#equipos', name: 'Equipos'},
    {path: '/#contacto', name: 'Soporte'},
]

type MenuItem = {
    icon: LucideIcon
    label: string
    href: string
    roles: UserRole[]
}

export const MENU_ITEMS: MenuItem[] = [
    // Panel de administración
    {icon: Home, label: 'Inicio', href: '/admin/inicio', roles: [UserRole.Administrador]},
    {icon: Hammer, label: 'Instalaciones', href: '/admin/instalaciones', roles: [UserRole.Administrador]},
    {icon: DollarSign, label: 'Ventas', href: '/admin/ventas', roles: [UserRole.Administrador]},
    {icon: UsersRound, label: 'Usuarios', href: '/admin/usuarios', roles: [UserRole.Administrador]},
    {icon: Users, label: 'Clientes', href: '/admin/clientes', roles: [UserRole.Administrador]},
    {icon: UserGroup, label: 'Equipos', href: '/admin/equipos', roles: [UserRole.Administrador]},
    {icon: MoundShovel, label: 'Materiales', href: '/admin/materiales', roles: [UserRole.Administrador]},
    {icon: Mails, label: 'Invitaciones', href: '/admin/invitaciones', roles: [UserRole.Administrador]},
    {icon: Rss, label: 'Suscripciones', href: '/admin/suscripciones', roles: [UserRole.Administrador]},
    {icon: User, label: 'Perfil', href: '/admin/perfil', roles: [UserRole.Administrador]},

    // Panel técnico
    {icon: Home, label: 'Inicio', href: '/technical/inicio', roles: [UserRole.Tecnico]},
    {icon: User, label: 'Perfil', href: '/technical/perfil', roles: [UserRole.Tecnico]},
    {icon: MoundShovel, label: 'Instalaciones', href: '/technical/instalaciones', roles: [UserRole.Tecnico]},
    {icon: UserGroup, label: 'Equipos', href: '/technical/equipos', roles: [UserRole.Tecnico]},

    // Panel vendedor
    {icon: Home, label: 'Inicio', href: '/seller/inicio', roles: [UserRole.Vendedor]},
    {icon: DollarSign, label: 'Ventas', href: '/seller/ventas', roles: [UserRole.Vendedor]},
    {icon: Users, label: 'Clientes', href: '/seller/clientes', roles: [UserRole.Vendedor]},
    {icon: User, label: 'Perfil', href: '/seller/perfil', roles: [UserRole.Vendedor]},
]



