import type { LucideIcon } from "lucide-react"
import { 
    Home,
    User,
    UserGroup,
    UsersRound,
    MoundShovel,
    Rss,
    Mails,
    Hammer
} from "lucide-react"
import { UserRole } from "./enum"

// Ruta del acceso de clientes
export const loginPath = '/login'

// Rutas base de cada panel; evita repetir ternarios por rol en la UI
export const ROLE_PATHS: Record<UserRole, { home: string; notifications: string }> = {
    [UserRole.Administrador]: {
        home: '/admin/inicio',
        notifications: '/admin/notificaciones',
    },
    [UserRole.Usuario]: {
        home: '/technical/inicio',
        notifications: '/technical/notificaciones',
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
    {icon: UsersRound, label: 'Usuarios', href: '/admin/usuarios', roles: [UserRole.Administrador]},
    {icon: UserGroup, label: 'Equipos', href: '/admin/equipos', roles: [UserRole.Administrador]},
    {icon: MoundShovel, label: 'Materiales', href: '/admin/materiales', roles: [UserRole.Administrador]},
    {icon: Mails, label: 'Invitaciones', href: '/admin/invitaciones', roles: [UserRole.Administrador]},
    {icon: Rss, label: 'Suscripciones', href: '/admin/suscripciones', roles: [UserRole.Administrador]},
    {icon: User, label: 'Perfil', href: '/admin/perfil', roles: [UserRole.Administrador]},

    // Panel técnico
    {icon: Home, label: 'Inicio', href: '/technical/inicio', roles: [UserRole.Usuario]},
    {icon: User, label: 'Perfil', href: '/technical/perfil', roles: [UserRole.Usuario]},
    {icon: MoundShovel, label: 'Instalaciones', href: '/technical/instalaciones', roles: [UserRole.Usuario]},
    {icon: UserGroup, label: 'Equipos', href: '/technical/equipos', roles: [UserRole.Usuario]},
]



