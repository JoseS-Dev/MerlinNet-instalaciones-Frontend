import { cn } from "@/shared/lib/cn"

export type TeamInstallationCount = {
  teamId: number
  nameTeam: string
  count: number
}

type TeamBarChartProps = {
  data: TeamInstallationCount[]
  /** Etiqueta del valor máximo, usada como referencia de la escala. */
  className?: string
}

/**
 * Barras horizontales con el nombre de la cuadrilla. Se dibujan en SVG puro
 * porque los nombres de las cuadrillas son largos y las barras en vertical
 * obligarían a inclinar el texto.
 */
export function TeamBarChart({ data, className }: TeamBarChartProps) {
  if (data.length === 0) {
    return (
      <p className={cn("py-8 text-center text-sm text-merlin-faint", className)}>
        No hay instalaciones por cuadrilla en este periodo.
      </p>
    )
  }

  const max = Math.max(...data.map((item) => item.count), 1)

  return (
    <ul className={cn("flex flex-col gap-4", className)}>
      {data.map((item) => {
        const percentage = Math.round((item.count / max) * 100)

        return (
          <li key={item.teamId} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-4">
              <span
                className="truncate text-sm font-medium text-merlin-ink"
                title={item.nameTeam}
              >
                {item.nameTeam}
              </span>
              <span className="shrink-0 font-mono text-sm tabular-nums text-merlin-muted">
                {item.count}
              </span>
            </div>

            <div
              className="h-2.5 overflow-hidden rounded-pill bg-merlin-surface-alt"
              role="img"
              aria-label={`${item.count} instalaciones en ${item.nameTeam}`}
            >
              <div
                className="h-full rounded-pill bg-linear-to-r from-merlin-accent to-merlin-accent-2 transition-[width] duration-500"
                style={{ width: `${Math.max(percentage, 2)}%` }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
