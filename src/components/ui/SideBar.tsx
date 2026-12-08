import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { Link, NavLink } from "react-router-dom"
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Globe,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { MENU_ITEMS, ROLE_PATHS } from "@/shared/config/navigation"
import { useAuth } from "@/app/providers/AuthProvider"
import { useNotificationsContext } from "@/app/providers/NotificationProvider"
import { usePersistentState } from "@/shared/hooks/usePersistentState"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { UserRole } from "@/shared/config/enum"
import { cn } from "@/shared/lib/cn"
import { ROLE_LABEL, ROLE_SECTION } from "@/shared/config/common"
import { getInitials } from "@/shared/lib/function"

interface SideBarProps {
  role: UserRole
}

export function SideBar({ role }: SideBarProps) {
  // El colapso se recuerda entre visitas
  const [collapsed, setCollapsed] = usePersistentState(
    "sidebarCollapsed",
    false,
  )
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const { unreadCount } = useNotificationsContext()

  const menuItems = MENU_ITEMS.filter((item) => item.roles.includes(role))
  const homePath = ROLE_PATHS[role].home

  const handleLogout = async () => {
    const response = await SweetAlert.confirm(
      "Cerrar sesión",
      "¿Estás seguro de que deseas cerrar sesión?",
      { confirmButtonText: "Sí, cerrar sesión", icon: "question" },
    )

    if (!response.isConfirmed) return

    setMobileOpen(false)
    logout()
  }

  // Escape cierra el menú móvil y se bloquea el scroll del fondo
  useEffect(() => {
    if (!mobileOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [mobileOpen])

  // Lista de navegación compartida entre escritorio y móvil
  const renderNavItems = (iconOnly: boolean): ReactNode => (
    <ul className="flex w-full flex-col gap-2 mt-2">
      {menuItems.map((item) => {
        const Icon = item.icon

        return (
          <li key={item.href} className="w-full">
            <NavLink
              to={item.href}
              end={item.href.endsWith("/inicio")}
              onClick={() => setMobileOpen(false)}
              title={iconOnly ? item.label : undefined}
              aria-label={item.label}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-merlin px-3 py-4 text-md font-medium",
                  "transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
                  "focus-visible:outline-merlin-gold-bright",
                  iconOnly && "justify-center px-0",
                  isActive
                    ? "bg-merlin-accent/20 text-merlin-surface"
                    : "text-merlin-surface/60 hover:bg-merlin-surface/10 hover:text-merlin-surface",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-0 top-1/2 h-5 -translate-y-1/2 rounded-r-full bg-merlin-gold-bright",
                      "transition-all duration-200",
                      isActive ? "w-1 opacity-100" : "w-0 opacity-0",
                    )}
                  />

                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className={cn(
                      "size-6 shrink-0 transition-colors duration-200",
                      isActive
                        ? "text-merlin-accent-2"
                        : "text-merlin-surface/45 group-hover:text-merlin-surface",
                    )}
                  />

                  {!iconOnly && <span className="truncate">{item.label}</span>}
                </>
              )}
            </NavLink>
          </li>
        )
      })}
    </ul>
  )

  // Bloque inferior: identidad del usuario, salida al sitio y cierre de sesión
  const renderUserFooter = (iconOnly: boolean): ReactNode => (
    <div
      className={cn(
        "mt-auto border-t border-merlin-surface/10 p-3",
        iconOnly && "flex flex-col items-center",
      )}
    >
      <div
        className={cn(
          "mb-3 flex items-center gap-3",
          iconOnly ? "justify-center" : "px-1",
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-merlin-gold-bright
          font-display text-sm font-bold text-merlin-ink"
        >
          {getInitials(user)}
        </span>

        {!iconOnly && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-merlin-surface">
              {user ? `${user.firstName} ${user.lastName}` : "Cargando…"}
            </p>
            <p className="truncate text-xs text-merlin-surface/50">
              {user?.email ?? ROLE_LABEL[role]}
            </p>
          </div>
        )}
      </div>

      <Link
        to="/"
        onClick={() => setMobileOpen(false)}
        title={iconOnly ? "Ver sitio" : undefined}
        aria-label="Ver sitio"
        className={cn(
          "flex items-center justify-center gap-3 rounded-merlin px-3 py-2.5 text-md font-medium",
          "text-merlin-surface/60 transition-colors duration-200 hover:bg-merlin-surface/10",
          "hover:text-merlin-surface focus-visible:outline-2 focus-visible:outline-offset-2",
          "focus-visible:outline-merlin-gold-bright",
          iconOnly && "justify-center px-0",
        )}
      >
        
          <Globe aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} />
        {!iconOnly && <span className="truncate">Página Principal</span>}
      </Link>

      <button
        type="button"
        onClick={handleLogout}
        title={iconOnly ? "Cerrar sesión" : undefined}
        aria-label="Cerrar sesión"
        className={cn(
          "flex w-full cursor-pointer items-center justify-center gap-3 rounded-merlin px-3 py-2.5 text-md font-medium",
          "text-merlin-surface/60 transition-colors duration-200 hover:bg-merlin-danger/15",
          "hover:text-merlin-surface focus-visible:outline-2 focus-visible:outline-offset-2",
          "focus-visible:outline-merlin-danger",
          iconOnly && "justify-center px-0",
        )}
      >
          <LogOut aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} />
        {!iconOnly && <span className="truncate">Cerrar sesión</span>}
      </button>
    </div>
  )

  return (
    <>
      {/* Móvil: barra superior con panel desplegable */}
      <div className="relative w-full md:hidden">
        <div
          className="flex h-16 items-center justify-between gap-4 border-b border-merlin-surface/10
          bg-merlin-ink px-4"
        >
          <Link
            to={homePath}
            aria-label="MerlinNet, ir al panel"
            className="shrink-0 rounded-merlin transition-opacity hover:opacity-80
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-gold-bright
            focus-visible:ring-offset-2 focus-visible:ring-offset-merlin-ink"
          >
            <img
              src="/Logo.svg"
              alt=""
              className="h-9 w-auto brightness-0 invert"
              draggable={false}
            />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to={ROLE_PATHS[role].notifications}
              aria-label={`Notificaciones${
                unreadCount > 0 ? `, ${unreadCount} sin leer` : ""
              }`}
              className="relative grid size-10 place-items-center rounded-merlin border
              border-merlin-surface/20 text-merlin-surface transition-colors duration-200
              hover:border-merlin-surface/40 hover:bg-merlin-surface/10
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merlin-gold-bright"
            >
              <Bell aria-hidden="true" className="size-5" strokeWidth={1.8} />

              {unreadCount > 0 && (
                <span
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                  className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full
                  bg-merlin-gold-bright px-1 text-[10px] font-bold text-merlin-ink tabular-nums
                  ring-2 ring-merlin-ink"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="sidebar-mobile-panel"
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex size-10 items-center justify-center rounded-merlin border
              border-merlin-surface/20 text-merlin-surface transition-colors duration-200
              hover:border-merlin-surface/40 hover:bg-merlin-surface/10
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merlin-gold-bright"
            >
              {mobileOpen ? (
                <X aria-hidden="true" className="size-5" strokeWidth={1.8} />
              ) : (
                <Menu aria-hidden="true" className="size-5" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <>
            <button
              type="button"
              aria-label="Cerrar menú"
              onClick={() => setMobileOpen(false)}
              className="fixed inset-x-0 bottom-0 top-16 z-30 cursor-default bg-merlin-ink/50 backdrop-blur-sm"
            />

            <nav
              id="sidebar-mobile-panel"
              className="absolute inset-x-0 top-full z-40 max-h-[calc(100vh-4rem)] overflow-y-auto
              border-b border-merlin-surface/10 bg-merlin-ink px-4 pb-4 shadow-merlin-lg
              animate-[header-menu-in_180ms_ease-out]"
            >
              <p className="px-3 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-eyebrow text-merlin-surface/40">
                {ROLE_SECTION[role]}
              </p>

              {renderNavItems(false)}
              {renderUserFooter(false)}
            </nav>
          </>
        )}
      </div>

      {/* Escritorio: barra lateral colapsable */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-merlin-surface/10",
          "bg-merlin-ink transition-[width] duration-300 md:flex",
          collapsed ? "w-20" : "w-106",
        )}
        aria-label="Navegación principal"
      >
        <div
          className={cn(
            "flex h-20 shrink-0 items-center justify-center border-b border-merlin-surface/10",
            collapsed ? "justify-center px-0" : "px-5",
          )}
        >
          <Link
            to={homePath}
            aria-label="MerlinNet, ir al panel"
            className="rounded-merlin transition-opacity hover:opacity-80
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-gold-bright
            focus-visible:ring-offset-2 focus-visible:ring-offset-merlin-ink"
          >
            <img
              src="/Logo.svg"
              alt=""
              className={cn(
                "w-auto brightness-0 invert transition-all duration-300",
                collapsed ? "h-8" : "h-14",
              )}
              draggable={false}
            />
          </Link>
        </div>

        {/* Control de colapso sobre el borde, como en la referencia */}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={
            collapsed ? "Expandir barra lateral" : "Colapsar barra lateral"
          }
          className="absolute -right-3 top-24 z-20 grid size-6 cursor-pointer place-items-center
          rounded-full border border-merlin-ink bg-merlin-accent text-merlin-surface
          shadow-merlin-sm transition-colors duration-200 hover:bg-merlin-accent-2
          hover:text-merlin-ink focus-visible:outline-2 focus-visible:outline-offset-2
          focus-visible:outline-merlin-gold-bright"
        >
          {collapsed ? (
            <ChevronRight aria-hidden="true" className="size-4" strokeWidth={2.5} />
          ) : (
            <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2.5} />
          )}
        </button>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 gap-2">
          {collapsed ? (
            <span
              aria-hidden="true"
              className="mx-auto mb-3 block h-px w-8 bg-merlin-surface/15"
            />
          ) : (
            <p className="px-3 pb-2 text-md text-left font-semibold italic border-b-2 border-merlin-surface/15  tracking-eyebrow text-merlin-surface/40">
              {ROLE_SECTION[role]}
            </p>
          )}

          {renderNavItems(collapsed)}
        </nav>

        {renderUserFooter(collapsed)}
      </aside>
    </>
  )
}
