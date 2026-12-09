import { Badge } from "@/components/ui/Badge"
import { CalendarDays, Mail, ShieldCheck, ShieldQuestion } from "lucide-react"
import type { BadgeVariant } from "@/components/ui/Badge"
import { ROLE_LABEL } from "@/shared/config/common"
import { UserRole } from "@/shared/config/enum"
import { formatFullDate } from "@/shared/lib/function"
import type { User } from "@/shared/types"

type UserCardProps = {
  user: User
}

// Color de la insignia según el rol del usuario
const ROLE_VARIANTS: Record<UserRole, BadgeVariant> = {
  [UserRole.Administrador]: "gold",
  [UserRole.Usuario]: "accent",
}

const ROLE_DOTS: Record<UserRole, string> = {
  [UserRole.Administrador]: "bg-merlin-gold",
  [UserRole.Usuario]: "bg-merlin-accent",
}

// Iniciales del avatar a partir del nombre y el apellido
function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?"
}

// Carta de un usuario registrado en la plataforma
export function UserCard({ user }: UserCardProps) {
  const fullName = `${user.firstName} ${user.lastName}`.trim()

  return (
    <article
      className="flex flex-col gap-4 rounded-merlin border border-merlin-line
      bg-merlin-surface p-5 shadow-merlin-sm transition-all duration-200
      hover:-translate-y-0.5 hover:border-merlin-accent/40 hover:shadow-merlin"
    >
      <header className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full
          bg-merlin-accent-soft font-display text-sm font-semibold text-merlin-accent"
        >
          {getInitials(user.firstName, user.lastName)}
        </span>

        <Badge
          variant={ROLE_VARIANTS[user.role] ?? "neutral"}
          dot
          dotClassName={ROLE_DOTS[user.role] ?? "bg-merlin-muted"}
        >
          {ROLE_LABEL[user.role] ?? user.role}
        </Badge>
      </header>

      <div className="flex min-w-0 flex-col gap-1.5">
        <h3
          className="line-clamp-1 font-display text-lg font-semibold leading-snug text-merlin-ink"
          title={fullName}
        >
          {fullName || "Usuario sin nombre"}
        </h3>

        <p
          className="flex min-w-0 items-center gap-1.5 text-sm text-merlin-muted"
          title={user.email}
        >
          <Mail
            aria-hidden="true"
            className="size-4 shrink-0 text-merlin-faint"
            strokeWidth={1.75}
          />
          <span className="truncate">{user.email}</span>
        </p>
      </div>

      <footer
        className="mt-auto flex flex-wrap items-center justify-between gap-2
        border-t border-merlin-line pt-4"
      >
        <span className="inline-flex items-center gap-1.5 text-xs text-merlin-faint">
          <CalendarDays
            aria-hidden="true"
            className="size-3.5 shrink-0"
            strokeWidth={1.75}
          />
          Registrado el {formatFullDate(user.createdAt)}
        </span>

        <span
          className={
            user.verified
              ? "inline-flex items-center gap-1 text-xs font-medium text-merlin-success"
              : "inline-flex items-center gap-1 text-xs font-medium text-merlin-muted"
          }
        >
          {user.verified ? (
            <ShieldCheck aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
          ) : (
            <ShieldQuestion
              aria-hidden="true"
              className="size-3.5"
              strokeWidth={1.75}
            />
          )}
          {user.verified ? "Verificado" : "Sin verificar"}
        </span>
      </footer>
    </article>
  )
}
