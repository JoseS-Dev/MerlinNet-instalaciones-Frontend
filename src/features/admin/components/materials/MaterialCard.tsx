import { Package, Pencil, Ruler } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { IconButton } from "@/components/ui/IconButton"
import { formatFullDate } from "@/shared/lib/function"
import type { Material } from "@/shared/types"

type MaterialCardProps = {
  material: Material
  onEdit?: (material: Material) => void
}

/**
 * Carta de material con cabecera degradada, icono destacado,
 * unidad de medida y acciones de edición.
 */
export function MaterialCard({ material, onEdit }: MaterialCardProps) {
  const unit = material.unit?.trim() || "Sin unidad"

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
        <Package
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
            <Package className="size-5" strokeWidth={1.75} />
          </span>

          {onEdit && (
            <span className="rounded-full bg-merlin-surface/20 ring-1
            ring-merlin-surface/30 backdrop-blur-sm">
              <IconButton
                label={`Editar material ${material.name}`}
                size="sm"
                onClick={() => onEdit(material)}
                className="text-merlin-surface hover:bg-merlin-surface/25
                hover:text-merlin-surface focus-visible:outline-merlin-surface"
              >
                <Pencil aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </IconButton>
            </span>
          )}
        </div>

        <div className="relative mt-4 flex flex-col gap-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-eyebrow
            text-merlin-surface/75"
          >
            Material
          </span>

          <h3
            className="line-clamp-2 font-display text-xl font-semibold leading-snug
            text-merlin-surface"
            title={material.name}
          >
            {material.name}
          </h3>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <p className="line-clamp-3 text-sm leading-relaxed text-merlin-muted">
          {material.description?.trim() || "Sin descripción"}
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
              <Ruler className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Unidad de medida
              </dt>
              <dd className="truncate text-sm font-semibold text-merlin-ink">
                {unit}
              </dd>
            </div>
          </div>
        </dl>

        <footer className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span className="text-xs text-merlin-faint">
            Creado el {formatFullDate(material.createdAt)}
          </span>

          <Badge variant="neutral" size="sm" className="shrink-0">
            {unit}
          </Badge>
        </footer>
      </div>
    </article>
  )
}
