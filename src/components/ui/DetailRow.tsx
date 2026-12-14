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
      <dt className="shrink-0 text-sm text-merlin-faint">{label}</dt>
      <dd className="min-w-0 text-right text-sm text-merlin-ink-2">{children}</dd>
    </div>
  )
}

interface DetailRowProps {
  icon: ReactNode
  label: string
  value: ReactNode
}

// Fila de dato con icono para las secciones del detalle
export function DetailRowAdmin({ icon, label, value }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-merlin
        bg-merlin-accent-soft text-merlin-accent"
      >
        {icon}
      </span>

      <div className="flex min-w-0 flex-col">
        <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
          {label}
        </dt>
        <dd className="wrap-break-words text-sm font-medium text-merlin-ink">
          {value}
        </dd>
      </div>
    </div>
  )
}

interface DetailSectionProps {
  title: string
  children: ReactNode
  className?: string
}

// Sección del modal con título y cuadrícula de datos
export function DetailSection({ title, children, className }: DetailSectionProps) {
  return (
    <section className={className}>
      <h3 className="font-display text-base font-semibold text-merlin-ink">
        {title}
      </h3>

      <dl className="mt-3 grid gap-4 rounded-merlin border border-merlin-line bg-merlin-bg p-4 sm:grid-cols-2">
        {children}
      </dl>
    </section>
  )
}
