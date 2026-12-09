import { CalendarDays, Mail, Pencil, X } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { NetworkLines } from "@/components/ui/NetworkLines"
import { formatFullDate } from "@/shared/lib/function"

type ProfileIdentityProps = {
  displayName: string
  initials: string
  email: string
  roleLabel: string
  createdAt?: string
  editing: boolean
  onToggleEditing: () => void
}

// Cabecera del perfil: identidad del usuario y control de edición
export function ProfileIdentity({
  displayName,
  initials,
  email,
  roleLabel,
  createdAt,
  editing,
  onToggleEditing,
}: ProfileIdentityProps) {
  return (
    <article
      className="relative overflow-hidden rounded-merlin border border-merlin-ink/20
      bg-merlin-ink text-merlin-surface shadow-merlin"
    >
      <div className="pointer-events-none absolute inset-0 opacity-50">
        <NetworkLines />
      </div>

      <div
        className="relative z-10 flex flex-col gap-6 p-5 sm:p-7
        lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <span
            aria-hidden="true"
            className="grid size-16 shrink-0 place-items-center rounded-full border
            border-merlin-surface/15 bg-merlin-accent font-display text-xl font-semibold
            text-merlin-surface shadow-merlin-sm sm:size-20 sm:text-2xl"
          >
            {initials}
          </span>

          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-eyebrow uppercase text-merlin-accent-2">
              {roleLabel ? `Perfil de ${roleLabel.toLowerCase()}` : "Perfil de usuario"}
            </span>

            <h1 className="truncate font-display text-2xl font-semibold sm:text-3xl">
              {displayName || "Tu perfil"}
            </h1>

            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm
              text-merlin-surface/70"
            >
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Mail
                  aria-hidden="true"
                  className="size-4 shrink-0"
                  strokeWidth={1.75}
                />
                <span className="truncate">{email || "Sin correo registrado"}</span>
              </span>

              {createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-4 shrink-0"
                    strokeWidth={1.75}
                  />
                  Miembro desde {formatFullDate(createdAt)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {editing && (
            <span
              className="inline-flex items-center gap-2 self-start rounded-pill border
              border-merlin-gold-bright/40 bg-merlin-gold-bright/10 px-3 py-1
              text-xs font-medium text-merlin-gold-bright sm:self-auto"
            >
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-merlin-gold-bright"
              />
              Modo edición
            </span>
          )}

          {editing ? (
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={onToggleEditing}
              className="w-full shrink-0 sm:w-auto"
              startIcon={
                <X aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
              }
            >
              Cancelar cambios
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={onToggleEditing}
              className="w-full shrink-0 sm:w-auto"
              startIcon={
                <Pencil
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={1.75}
                />
              }
            >
              Editar perfil
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
