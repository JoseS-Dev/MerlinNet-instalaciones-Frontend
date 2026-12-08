import { Bell } from "lucide-react"
import { Link } from "react-router-dom"
import { UserRole } from "@/shared/config/enum"
import { ROLE_PATHS } from "@/shared/config/navigation"
import { useNotificationsContext } from "@/app/providers/NotificationProvider"
import { useAuth } from "@/app/providers/AuthProvider"
import { formatDate, getGreeting } from "@/shared/lib/function"
import { ROLE_LABEL } from "@/shared/lib/function"

type HeaderInternalProps = {
  /** Saludo visible. Si se omite, se calcula según la hora del día. */
  greeting?: string
  /** Nombre a mostrar. Si se omite, se toma del usuario autenticado. */
  userName?: string
  role: UserRole
}


export function HeaderInternal({
  greeting,
  userName,
  role,
}: HeaderInternalProps) {
  const { unreadCount } = useNotificationsContext()
  const { user } = useAuth()

  const displayName = userName ?? user?.firstName ?? ROLE_LABEL[role]
  const notificationsHref = ROLE_PATHS[role].notifications
  const badge = unreadCount > 99 ? "99+" : String(unreadCount)

  return (
    <header
      className="sticky top-0 z-30 hidden h-20 w-full shrink-0 items-center justify-between
      gap-4 border-b border-merlin-surface/10 bg-merlin-ink px-4 sm:px-6 md:flex lg:px-8"
    >
      <div className="flex min-w-0 flex-col justify-center">
        <h1 className="truncate font-display text-md font-semibold text-merlin-surface lg:text-2xl">
          {greeting ?? getGreeting()}, {displayName}
        </h1>
        <p className="truncate text-xs font-medium tracking-eyebrow text-merlin-surface/50">
          {formatDate()}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          to={notificationsHref}
          aria-label={`Notificaciones${
            unreadCount > 0 ? `, ${unreadCount} sin leer` : ""
          }`}
          className="relative grid size-11 place-items-center rounded-full bg-merlin-surface/10
          transition-colors duration-200 hover:bg-merlin-surface/20
          focus-visible:outline-2 focus-visible:outline-offset-2
          focus-visible:outline-merlin-gold-bright"
        >
          <Bell
            aria-hidden="true"
            className="size-5 text-merlin-surface/80"
            strokeWidth={1.75}
          />

          {unreadCount > 0 && (
            <span
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center
              rounded-full bg-merlin-gold-bright px-1 text-[11px] font-bold text-merlin-ink
              tabular-nums ring-2 ring-merlin-ink"
            >
              {badge}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}
