import type { ReactNode } from "react"

// Fila de dato con etiqueta y valor
export function DetailRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="shrink-0 text-md text-merlin-faint">{label}</dt>
      <dd className="min-w-0 text-right text-md text-merlin-ink-2">{children}</dd>
    </div>
  )
}
