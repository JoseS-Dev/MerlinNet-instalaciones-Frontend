import { Badge } from "@/components/ui/Badge"
import {
  CalendarDays,
  Mail,
  Phone,
  ShieldCheck,
  ShieldQuestion,
  UserRound,
} from "lucide-react"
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
  [UserRole.Tecnico]: "accent",
  [UserRole.Vendedor]: "accent",
}

const ROLE_DOTS: Record<UserRole, string> = {
  [UserRole.Administrador]: "bg-merlin-gold",
  [UserRole.Tecnico]: "bg-merlin-accent",
  [UserRole.Vendedor]: "bg-merlin-accent",
}

// Iniciales del avatar a partir del nombre y el apellido
function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?"
}

/**
 * Carta de usuario con cabecera degradada, avatar de iniciales,
 * insignia de rol y resumen en fichas.
 */
export function UserCard({ user }: UserCardProps) {
  const fullName = `${user.firstName} ${user.lastName}`.trim()

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-merlin border
      border-merlin-line bg-merlin-surface shadow-merlin-sm transition-all
      duration-300 hover:-translate-y-1 hover:border-merlin-accent/40
      hover:shadow-merlin-lg"
    >
      {/* Franja de acento según el rol del usuario */}
      <span
        aria-hidden="true"
        className={
          user.role === UserRole.Administrador
            ? "absolute inset-x-0 top-0 z-10 h-1 bg-linear-to-r from-merlin-gold to-merlin-gold-bright"
            : "absolute inset-x-0 top-0 z-10 h-1 bg-merlin-accent"
        }
      />

      <header
        className="relative overflow-hidden bg-linear-to-br from-merlin-accent
        via-merlin-accent-2 to-merlin-ink px-5 pt-6 pb-8"
      >
        {/* Textura decorativa de la cabecera */}
        <UserRound
          aria-hidden="true"
          className="absolute -right-4 -bottom-8 size-40 text-merlin-surface/15
          transition-transform duration-500 group-hover:scale-110"
          strokeWidth={1.1}
        />

        <div className="relative flex items-start justify-between gap-3">
          <span
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-full
            bg-merlin-surface/20 font-display text-lg font-semibold
            text-merlin-surface ring-1 ring-merlin-surface/30 backdrop-blur-sm
            transition-colors duration-300 group-hover:bg-merlin-surface/30"
          >
            {getInitials(user.firstName, user.lastName)}
          </span>

          <Badge
            variant={ROLE_VARIANTS[user.role] ?? "neutral"}
            dot
            dotClassName={ROLE_DOTS[user.role] ?? "bg-merlin-muted"}
            className="border-transparent bg-merlin-surface/95 shadow-merlin-sm"
          >
            {ROLE_LABEL[user.role] ?? user.role}
          </Badge>
        </div>

        <div className="relative mt-4 flex flex-col gap-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-eyebrow
            text-merlin-surface/75"
          >
            Usuario
          </span>

          <h3
            className="line-clamp-2 font-display text-xl font-semibold leading-snug
            text-merlin-surface"
            title={fullName}
          >
            {fullName || "Usuario sin nombre"}
          </h3>

          <p
            className="flex min-w-0 items-center gap-1.5 text-sm text-merlin-surface/80"
            title={user.email}
          >
            <Mail aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{user.email}</span>
          </p>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <dl className="grid gap-2.5">
          <div
            className="flex items-center gap-3 rounded-merlin border border-merlin-line
            bg-merlin-bg px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <Phone className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Teléfono
              </dt>
              <dd className="truncate text-sm font-semibold text-merlin-ink">
                {user.phone || "No registrado"}
              </dd>
            </div>
          </div>

          <div
            className="flex items-center gap-3 rounded-merlin border border-merlin-line
            bg-merlin-bg px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <CalendarDays className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Registrado
              </dt>
              <dd className="truncate text-sm font-semibold text-merlin-ink">
                {formatFullDate(user.createdAt)}
              </dd>
            </div>
          </div>
        </dl>

        <footer className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span
            className={
              user.verified
                ? "inline-flex items-center gap-1.5 text-xs font-medium text-merlin-success"
                : "inline-flex items-center gap-1.5 text-xs font-medium text-merlin-muted"
            }
          >
            {user.verified ? (
              <ShieldCheck aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            ) : (
              <ShieldQuestion aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            )}
            {user.verified ? "Cuenta verificada" : "Cuenta sin verificar"}
          </span>

          <Badge
            variant={user.verified ? "success" : "neutral"}
            size="sm"
            className="shrink-0"
          >
            {user.verified ? "Verificado" : "Pendiente"}
          </Badge>
        </footer>
      </div>
    </article>
  )
}
