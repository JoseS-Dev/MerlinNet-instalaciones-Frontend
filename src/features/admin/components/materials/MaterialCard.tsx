import { Package } from "lucide-react"
import type { Material } from "@/shared/types"

type MaterialCardProps = {
  material: Material
}

/**
 * Carta minimalista de material: nombre y descripción.
 */
export function MaterialCard({ material }: MaterialCardProps) {
  return (
    <article
      className="group flex flex-col gap-3 rounded-merlin border border-merlin-line
      bg-merlin-surface p-5 shadow-merlin-sm transition-all duration-200
      hover:-translate-y-0.5 hover:border-merlin-accent/40 hover:shadow-merlin"
    >
      <span
        aria-hidden="true"
        className="grid size-11 place-items-center rounded-merlin bg-merlin-accent-soft
        text-merlin-accent transition-colors duration-200 group-hover:bg-merlin-accent
        group-hover:text-merlin-surface"
      >
        <Package className="size-5" strokeWidth={1.75} />
      </span>

      <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-merlin-ink">
        {material.name}
      </h3>

      <p className="line-clamp-3 text-sm leading-relaxed text-merlin-muted">
        {material.description?.trim() || "Sin descripción"}
      </p>
    </article>
  )
}
