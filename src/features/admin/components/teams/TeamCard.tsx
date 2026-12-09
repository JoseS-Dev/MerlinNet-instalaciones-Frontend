import { UsersRound } from "lucide-react"
import type { Equipment } from "@/shared/types"

type TeamCardProps = {
  team: Equipment
}

/**
 * Carta llamativa de cuadrilla: banda degradada con icono, nombre y
 * descripción del equipo.
 */
export function TeamCard({ team }: TeamCardProps) {
  return (
    <article
      className="group flex flex-col overflow-hidden rounded-merlin border border-merlin-line
      bg-merlin-surface shadow-merlin-sm transition-all duration-200
      hover:-translate-y-0.5 hover:border-merlin-accent/40 hover:shadow-merlin"
    >
      <div
        aria-hidden="true"
        className="relative h-24 overflow-hidden bg-linear-to-br
        from-merlin-accent via-merlin-accent-2 to-merlin-ink"
      >
        <UsersRound
          className="absolute -bottom-5 -right-3 size-24 text-merlin-surface/15
          transition-transform duration-300 group-hover:scale-110"
          strokeWidth={1.25}
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-[11px] font-semibold uppercase tracking-eyebrow text-merlin-accent">
          Cuadrilla
        </span>

        <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-merlin-ink">
          {team.nameTeam}
        </h3>

        <p className="line-clamp-3 text-sm leading-relaxed text-merlin-muted">
          {team.descriptionTeam?.trim() || "Sin descripción"}
        </p>
      </div>
    </article>
  )
}
