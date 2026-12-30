import { ArrowUpRight, Fingerprint, Mail, Pencil, Phone, Trash2, UserRound } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { IconButton } from "@/components/ui/IconButton"
import { formatFullDate } from "@/shared/lib/function"
import type { Client } from "@/shared/types"

type ClientCardProps = {
  client: Client
  /** Abre el modal con la información detallada del cliente. */
  onView?: (client: Client) => void
  /** Abre el modal para editar los datos del cliente. */
  onEdit?: (client: Client) => void
  /** Elimina al cliente. Solo lo usa el administrador. */
  onDelete?: (client: Client) => void
}

/**
 * Carta de cliente: cabecera degradada con el nombre, insignia de
 * identificación y fichas con correo, teléfono y registro.
 */
export function ClientCard({ client, onView, onEdit, onDelete }: ClientCardProps) {
  const name = client.nameClient?.trim() || "Cliente sin nombre"
  const email = client.emailClient?.trim() || "Sin correo"
  const phone = client.mainPhoneNumber?.trim() || "Sin teléfono"
  const identification = client.identificationClient?.trim() || "Sin identificación"

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-merlin border
      border-merlin-line bg-merlin-surface shadow-merlin-sm transition-all
      duration-300 hover:-translate-y-1 hover:border-merlin-accent/40
      hover:shadow-merlin-lg"
    >
      {/* Franja de acento superior */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10 h-1 bg-linear-to-r
        from-merlin-accent via-merlin-accent-2 to-merlin-gold-bright"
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
            className="grid size-12 shrink-0 place-items-center rounded-merlin
            bg-merlin-surface/20 text-merlin-surface ring-1 ring-merlin-surface/30
            backdrop-blur-sm transition-colors duration-300
            group-hover:bg-merlin-surface/30"
          >
            <UserRound className="size-5" strokeWidth={1.75} />
          </span>

          <Badge
            variant="accent"
            dot
            dotClassName="bg-merlin-accent"
            className="border-transparent bg-merlin-surface/95 shadow-merlin-sm"
          >
            Cliente
          </Badge>
        </div>

        <div className="relative mt-4 flex flex-col gap-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-eyebrow
            text-merlin-surface/75"
          >
            Cliente
          </span>

          <h3
            className="line-clamp-2 font-display text-xl font-semibold leading-snug
            text-merlin-surface"
            title={name}
          >
            {name}
          </h3>

          <p
            className="flex min-w-0 items-center gap-1.5 text-sm text-merlin-surface/80"
            title={email}
          >
            <Mail aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{email}</span>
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
              <Fingerprint className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Identificación
              </dt>
              <dd
                className="truncate text-sm font-semibold text-merlin-ink"
                title={identification}
              >
                {identification}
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
              <Phone className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Teléfono
              </dt>
              <dd
                className="truncate text-sm font-semibold text-merlin-ink"
                title={phone}
              >
                {phone}
              </dd>
            </div>
          </div>
        </dl>

        <footer className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span className="text-xs text-merlin-muted">
            Registrado el {formatFullDate(client.createdAt)}
          </span>

          <div className="flex items-center gap-1">
            {onEdit && (
              <IconButton
                label={`Editar cliente ${name}`}
                size="sm"
                onClick={() => onEdit(client)}
              >
                <Pencil aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </IconButton>
            )}

            {onDelete && (
              <IconButton
                label={`Eliminar cliente ${name}`}
                size="sm"
                variant="danger"
                onClick={() => onDelete(client)}
              >
                <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </IconButton>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={() => onView?.(client)}
              disabled={!onView}
              endIcon={
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={1.75}
                />
              }
            >
              Ver detalles
            </Button>
          </div>
        </footer>
      </div>
    </article>
  )
}
