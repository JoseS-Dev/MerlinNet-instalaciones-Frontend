import { Pencil, Trash2, UsersRound } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { IconButton } from "@/components/ui/IconButton"
import type { Equipment } from "@/shared/types"

type TeamCardProps = {
  team: Equipment
  /** Abre la modal con los integrantes de la cuadrilla. */
  onView?: (team: Equipment) => void
  onEdit?: (team: Equipment) => void
  onDelete?: (team: Equipment) => void
}

/**
 * Carta de cuadrilla: cabecera degradada, descripción y
 * acciones para ver integrantes, editar o eliminar.
 */
export function TeamCard({ team, onView, onEdit, onDelete }: TeamCardProps) {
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
        <UsersRound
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
            <UsersRound className="size-5" strokeWidth={1.75} />
          </span>

          <Badge
            variant="accent"
            dot
            dotClassName="bg-merlin-accent"
            className="border-transparent bg-merlin-surface/95 shadow-merlin-sm"
          >
            Cuadrilla
          </Badge>
        </div>

        <div className="relative mt-4 flex flex-col gap-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-eyebrow
            text-merlin-surface/75"
          >
            Cuadrilla
          </span>

          <h3
            className="line-clamp-2 font-display text-xl font-semibold leading-snug
            text-merlin-surface"
            title={team.nameTeam}
          >
            {team.nameTeam}
          </h3>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <p className="line-clamp-3 text-sm leading-relaxed text-merlin-muted">
          {team.descriptionTeam?.trim() || "Sin descripción"}
        </p>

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
              <UsersRound className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Integrantes
              </dt>
              <dd className="truncate text-sm font-semibold text-merlin-ink">
                Ver técnicos asignados
              </dd>
            </div>
          </div>
        </dl>

        <footer className="mt-auto flex items-center justify-between gap-2 pt-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onView?.(team)}
            disabled={!onView}
            startIcon={
              <UsersRound
                aria-hidden="true"
                className="size-4"
                strokeWidth={1.75}
              />
            }
          >
            Ver integrantes
          </Button>

          <div className="flex items-center gap-1">
            <IconButton
              label={`Editar cuadrilla ${team.nameTeam}`}
              size="sm"
              onClick={() => onEdit?.(team)}
              disabled={!onEdit}
            >
              <Pencil aria-hidden="true" className="size-4" strokeWidth={1.75} />
            </IconButton>

            <IconButton
              label={`Eliminar cuadrilla ${team.nameTeam}`}
              size="sm"
              variant="danger"
              onClick={() => onDelete?.(team)}
              disabled={!onDelete}
            >
              <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
            </IconButton>
          </div>
        </footer>
      </div>
    </article>
  )
}
