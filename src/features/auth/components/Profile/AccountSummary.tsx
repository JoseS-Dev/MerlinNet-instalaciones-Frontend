import { CalendarDays, Mail, Phone } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Card } from "@/components/ui/Card"
import { formatFullDate } from "@/shared/lib/function"

type AccountSummaryProps = {
  roleLabel: string
  verified: boolean
  email: string
  phone: string
  createdAt?: string
}

type SummaryRowProps = {
  icon: LucideIcon
  label: string
  value: string
}

function SummaryRow({ icon: Icon, label, value }: SummaryRowProps) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full
        bg-merlin-surface-alt text-merlin-muted"
      >
        <Icon className="size-4" strokeWidth={1.75} />
      </span>

      <div className="min-w-0 flex-1">
        <dt className="text-xs uppercase tracking-wide text-merlin-faint">
          {label}
        </dt>
        <dd className="break-words text-sm font-medium text-merlin-ink">
          {value}
        </dd>
      </div>
    </div>
  )
}

// Resumen de solo lectura de la cuenta, visible junto al formulario
export function AccountSummary({
  roleLabel,
  verified,
  email,
  phone,
  createdAt,
}: AccountSummaryProps) {
  return (
    <Card as="section" className="flex flex-col gap-5 p-5">
      <header className="flex flex-col gap-1 border-b border-merlin-line pb-4">
        <h2 className="font-display text-base font-semibold text-merlin-ink">
          Resumen de la cuenta
        </h2>

        <p className="text-xs leading-relaxed text-merlin-muted">
          Así se ve tu cuenta dentro de MerlinNet.
        </p>
      </header>

      <dl className="flex flex-col gap-4">
        <SummaryRow icon={Mail} label="Correo" value={email || "Sin registrar"} />
        <SummaryRow
          icon={Phone}
          label="Teléfono"
          value={phone || "Sin registrar"}
        />
        <SummaryRow
          icon={CalendarDays}
          label="Miembro desde"
          value={createdAt ? formatFullDate(createdAt) : "—"}
        />
      </dl>

      <div className="flex flex-wrap gap-2 border-t border-merlin-line pt-4">
        {roleLabel && (
          <Badge variant="accent" dot dotClassName="bg-merlin-accent">
            {roleLabel}
          </Badge>
        )}

        <Badge
          variant={verified ? "success" : "gold"}
          dot
          dotClassName={verified ? "bg-merlin-success" : "bg-merlin-gold"}
        >
          {verified ? "Cuenta verificada" : "Sin verificar"}
        </Badge>
      </div>
    </Card>
  )
}
