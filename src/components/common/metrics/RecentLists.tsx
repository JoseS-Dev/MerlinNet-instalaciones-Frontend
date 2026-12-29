import { Link } from "react-router-dom"
import { CalendarDays, ChevronRight, MapPin, UsersRound } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import {
  INSTALLATION_STATUS_DOT,
  INSTALLATION_STATUS_LABELS,
  INSTALLATION_STATUS_VARIANTS,
  ROLE_LABEL,
} from "@/shared/config/common"
import { UserRole } from "@/shared/config/enum"
import { cn } from "@/shared/lib/cn"
import { formatCalendarDate } from "@/shared/lib/function"
import type { Installation, User } from "@/shared/types"

type RecentListsProps = {
  installations: Installation[]
  users: User[]
}

/** Últimas instalaciones y últimos usuarios registrados. */
export function RecentLists({ installations, users }: RecentListsProps) {
  return (
    <div className="grid gap-6 2xl:grid-cols-2">
      <RecentInstallations installations={installations} />
      <RecentUsers users={users} />
    </div>
  )
}

function RecentInstallations({ installations }: { installations: Installation[] }) {
  if (installations.length === 0) {
    return (
      <div className="flex flex-col gap-5 rounded-merlin border border-merlin-line bg-merlin-surface p-5 shadow-merlin-sm md:p-6">
        <h3 className="font-display text-lg font-semibold text-merlin-ink">
          Últimas instalaciones
        </h3>
        <p className="py-6 text-center text-sm text-merlin-faint">
          Todavía no hay instalaciones registradas en este periodo.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 rounded-merlin border border-merlin-line bg-merlin-surface p-5 shadow-merlin-sm md:p-6">
      <h3 className="font-display text-lg font-semibold text-merlin-ink">
        Últimas instalaciones
      </h3>

      <ul className="flex flex-col gap-4 divide-y divide-merlin-line">
        {installations.map((installation) => (
          <li key={installation.id} className="p-4">
            <Link
              to={`/admin/instalaciones/editar/${installation.id}`}
              className="group flex flex-col gap-2 py-3 transition-colors duration-200
              first:pt-0 last:pb-0 hover:text-merlin-accent focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-merlin-accent
              sm:flex-row sm:items-center sm:gap-3"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <MapPin className="size-4" strokeWidth={1.75} />
              </span>

              <span className="flex min-w-0 flex-col gap-1 sm:flex-1 sm:flex-row sm:items-center sm:gap-3">
                <span className="flex min-w-0 flex-col sm:flex-1">
                  <span className="truncate font-medium text-merlin-ink transition-colors duration-200 group-hover:text-merlin-accent">
                   {installation.client?.nameClient ?? "Cliente"}
                  </span>
                  <span className="truncate text-sm text-merlin-muted">
                    {installation.team?.nameTeam ?? "Sin cuadrilla"}
                  </span>
                </span>

                <span className="flex flex-col items-start gap-1 sm:shrink-0 sm:flex-row sm:items-center sm:gap-3">
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-merlin-faint">
                    <CalendarDays className="size-3.5" strokeWidth={1.75} />
                    {formatCalendarDate(installation.dateOfInstallation)}
                  </span>

                  <Badge
                    variant={INSTALLATION_STATUS_VARIANTS[installation.status]}
                    size="sm"
                    dot
                    dotClassName={INSTALLATION_STATUS_DOT[installation.status]}
                  >
                    {INSTALLATION_STATUS_LABELS[installation.status]}
                  </Badge>
                </span>
              </span>

              <ChevronRight
                aria-hidden="true"
                className="hidden size-4 shrink-0 text-merlin-faint transition-transform
                duration-200 group-hover:translate-x-0.5 sm:block"
                strokeWidth={1.75}
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function RecentUsers({ users }: { users: User[] }) {
  return (
    <div className="flex flex-col gap-5 rounded-merlin border border-merlin-line bg-merlin-surface p-5 shadow-merlin-sm md:p-6">
      <h3 className="font-display text-lg font-semibold text-merlin-ink">
        Últimos usuarios
      </h3>

      {users.length === 0 ? (
        <p className="py-6 text-center text-sm text-merlin-faint">
          Todavía no hay usuarios registrados en este periodo.
        </p>
      ) : (
        <ul className="flex flex-col gap-4 divide-y divide-merlin-line">
          {users.map((user) => (
            <li
              key={user.id}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-3"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold",
                  "sm:size-12",
                  user.role === "Administrador"
                    ? "bg-merlin-gold-soft text-merlin-gold-text"
                    : "bg-merlin-accent-soft text-merlin-accent",
                )}
              >
                {user.firstName.charAt(0)}
                {user.lastName.charAt(0)}
              </span>

              <span className="flex min-w-0 flex-col sm:flex-1">
                <span className="truncate font-medium text-merlin-ink">
                  {user.firstName} {user.lastName}
                </span>
                <span className="truncate text-sm text-merlin-muted">
                  {user.email}
                </span>
              </span>

              <span className="flex shrink-0 items-center gap-1.5 text-xs text-merlin-muted sm:text-sm">
                <UsersRound className="size-3.5" strokeWidth={1.75} />
                {user.role === UserRole.Administrador
                  ? "Admin"
                  : (ROLE_LABEL[user.role] ?? user.role)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
