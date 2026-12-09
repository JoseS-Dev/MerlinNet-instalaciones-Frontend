import { Wifi } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { TextArea } from "@/components/ui/TextArea"
import {
  SUBSCRIPTION_DESCRIPTION_MAX,
  SUBSCRIPTION_NAME_MAX,
} from "@/features/admin/hooks/subscriptions/useSubscriptionForm"
import type { SubscriptionFormState } from "@/features/admin/hooks/subscriptions/useSubscriptionForm"
import {
  formatBillingPeriod,
  formatPrice,
  getBillingCycleLabel,
} from "@/shared/lib/function"
import { PlanType } from "@/shared/config/enum"

const DURATIONS = [
  { value: "30", label: "Mensual (30 días)" },
  { value: "90", label: "Trimestral (90 días)" },
  { value: "365", label: "Anual (365 días)" },
]

interface SubscriptionFormProps {
  form: SubscriptionFormState
}

// Formulario del plan de suscripción (sirve para crearlo y para actualizarlo)
export function SubscriptionForm({ form }: SubscriptionFormProps) {
  const parsedPrice = Number(form.price)
  const previewPrice = Number.isFinite(parsedPrice) ? parsedPrice : 0

  return (
    <form
      id="subscription-form"
      onSubmit={form.handleSubmit}
      className="grid gap-6 px-5 py-6 sm:px-7 md:grid-cols-[1.1fr_0.9fr]
      md:items-start"
    >
      <div className="flex flex-col gap-5">
        <Field
            label="Segmento"
            htmlFor="subscription-segment"
            required
            hint="El segmento determina el tipo de cliente que puede contratar este plan."
        >
            <Select
                id="subscription-segment"
                value={form.typeSubscription}
                onChange={(event) => form.setTypeSubscription(event.target.value as PlanType)}
                options={[
                    { value: PlanType.Residencial, label: "Residencial" },
                    { value: PlanType.Empresarial, label: "Empresarial" },
                ]}
            />
        </Field>
        
        <Field
          label="Plan"
          htmlFor="subscription-name"
          required
          hint="El nombre identifica el plan en el catálogo."
        >
          <Input
            id="subscription-name"
            value={form.name}
            onChange={(event) => form.setName(event.target.value)}
            maxLength={SUBSCRIPTION_NAME_MAX}
            placeholder="Plan básico"
          />
        </Field>

        <Field
          label="Descripción"
          htmlFor="subscription-description"
          hint={`${form.description.length}/${SUBSCRIPTION_DESCRIPTION_MAX}`}
        >
          <TextArea
            id="subscription-description"
            value={form.description}
            onChange={(event) => form.setDescription(event.target.value)}
            maxLength={SUBSCRIPTION_DESCRIPTION_MAX}
            rows={4}
            placeholder="Explica para quién es este plan y qué incluye."
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Precio" htmlFor="subscription-price" required>
            <Input
              id="subscription-price"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) => form.setPrice(event.target.value)}
              placeholder="45.00"
              startIcon={
                <span className="text-sm font-medium text-merlin-muted">$</span>
              }
            />
          </Field>

          <Field label="Duración" htmlFor="subscription-duration" required>
            <Select
              id="subscription-duration"
              value={String(form.durationInDays)}
              onChange={(event) =>
                form.setDurationInDays(Number(event.target.value))
              }
              options={DURATIONS}
            />
          </Field>
        </div>
      </div>

      <aside className="flex flex-col gap-3">
        <span className="text-eyebrow uppercase text-merlin-faint">
          Vista previa
        </span>

        <article
          className="flex flex-col gap-5 rounded-merlin border border-merlin-line
          bg-merlin-bg p-4"
        >
          <header className="flex items-start justify-between gap-3">
            <span
              aria-hidden="true"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <Wifi className="h-5 w-5" strokeWidth={1.75} />
            </span>

            <Badge variant="accent" dot dotClassName="bg-merlin-accent">
              {getBillingCycleLabel(form.durationInDays)}
            </Badge>
          </header>

          <div className="flex flex-col gap-2">
            <h3
              className="font-display text-base font-semibold leading-snug
              text-merlin-ink"
            >
              {form.name.trim() || "Tu plan aparece aquí"}
            </h3>

            <p className="line-clamp-2 text-sm leading-relaxed text-merlin-muted">
              {form.description.trim() || "Sin descripción"}
            </p>
          </div>

          <div className="mt-auto flex items-baseline gap-1.5">
            <span className="text-price font-display font-semibold text-merlin-ink">
              {formatPrice(previewPrice)}
            </span>

            <span className="text-sm text-merlin-faint">
              {formatBillingPeriod(form.durationInDays)}
            </span>
          </div>
        </article>
      </aside>
    </form>
  )
}
