import {
  CalendarDays,
  CreditCard,
  Fingerprint,
  MapPin,
  ShoppingCart,
  UserRound,
} from "lucide-react"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { useSubscriptionsList } from "@/features/admin/hooks/subscriptions/useSubscriptions"
import { FORM_LABEL_CLASS, FormSection } from "@/features/installations/components/FormSection"
import type { SaleWizardState } from "@/features/seller/hooks/sale/useSaleWizard"
import { SALE_STATUS_LABELS } from "@/shared/config/common"
import { SaleStatus } from "@/shared/config/enum"
import { TODAY_ISO } from "@/shared/config/constant"
import { formatPrice } from "@/shared/lib/function"

interface SaleDataStepProps {
  wizard: SaleWizardState
}

/**
 * Tercer paso del asistente de ventas: plan de suscripción, fecha de la venta
 * y resumen de lo registrado.
 *
 * El estado no se cambia desde aquí: se modifica con el endpoint de
 * transiciones, desde la carta o el detalle de la venta.
 */
export function SaleDataStep({ wizard }: SaleDataStepProps) {
  const {
    saleForm,
    updateSaleField,
    saleFieldError,
    form,
    address,
    isEditing,
    status,
  } = wizard

  const { subscriptions } = useSubscriptionsList({ page: 1, limit: 100 })

  const planOptions = subscriptions.map((plan) => ({
    value: String(plan.id),
    label: `${plan.name} — ${formatPrice(plan.price)}`,
  }))

  const selectedPlan = subscriptions.find(
    (plan) => String(plan.id) === saleForm.subscriptionPlanId,
  )

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-12">
        <FormSection
          title="Plan y fecha"
          description="Plan contratado y momento en que se registra la venta."
          className="lg:col-span-5"
        >
          <div className="grid gap-4">
            <Field
              label="Plan de suscripción"
              htmlFor="sale-plan"
              required
              error={saleFieldError("subscriptionPlanId")}
              labelClassName={FORM_LABEL_CLASS}
            >
              <Select
                id="sale-plan"
                value={saleForm.subscriptionPlanId}
                onChange={(event) =>
                  updateSaleField("subscriptionPlanId", event.target.value)
                }
                placeholder="Selecciona un plan"
                options={planOptions}
                invalid={Boolean(saleFieldError("subscriptionPlanId"))}
              />
            </Field>

            <Field
              label="Fecha de la venta"
              htmlFor="sale-date"
              required
              error={saleFieldError("dateOfSale")}
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="sale-date"
                type="date"
                value={saleForm.dateOfSale}
                max={TODAY_ISO}
                onChange={(event) =>
                  updateSaleField("dateOfSale", event.target.value)
                }
                invalid={Boolean(saleFieldError("dateOfSale"))}
                startIcon={<CalendarDays className="size-4" strokeWidth={1.75} />}
              />
            </Field>
          </div>
        </FormSection>

        {/* Resumen de lo registrado */}
        <FormSection
          title="Resumen de la venta"
          description="Revisa los datos antes de guardar la venta."
          className="lg:col-span-7"
        >
          <dl className="grid gap-2.5 sm:grid-cols-2">
            <div
              className="flex items-center gap-3 rounded-merlin border border-merlin-line
              bg-merlin-bg px-3 py-2.5"
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <UserRound className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex min-w-0 flex-col">
                <dt className="text-[11px] uppercase tracking-eyebrow text-merlin-faint">
                  Cliente
                </dt>
                <dd className="truncate text-sm font-semibold text-merlin-ink">
                  {form.nameClient.trim() || "Sin nombre"}
                </dd>
                <dd className="flex items-center gap-1.5 truncate text-xs text-merlin-muted">
                  <Fingerprint className="size-3" strokeWidth={1.75} />
                  {form.identificationClient.trim() || "Sin identificación"}
                </dd>
              </div>
            </div>

            <div
              className="flex items-center gap-3 rounded-merlin border border-merlin-line
              bg-merlin-bg px-3 py-2.5"
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <CreditCard className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex min-w-0 flex-col">
                <dt className="text-[11px] uppercase tracking-eyebrow text-merlin-faint">
                  Plan
                </dt>
                <dd className="truncate text-sm font-semibold text-merlin-ink">
                  {selectedPlan?.name ?? "Sin plan"}
                </dd>
                {selectedPlan && (
                  <dd className="truncate text-xs text-merlin-muted">
                    {formatPrice(selectedPlan.price)} · {selectedPlan.durationInDays} días
                  </dd>
                )}
              </div>
            </div>

            <div
              className="flex items-center gap-3 rounded-merlin border border-merlin-line
              bg-merlin-bg px-3 py-2.5 sm:col-span-2"
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <MapPin className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex min-w-0 flex-col">
                <dt className="text-[11px] uppercase tracking-eyebrow text-merlin-faint">
                  Dirección
                </dt>
                <dd className="truncate text-sm font-semibold text-merlin-ink">
                  {address.addressComplete.trim() || "Sin dirección"}
                </dd>
              </div>
            </div>

            <div
              className="flex items-center gap-3 rounded-merlin border border-merlin-line
              bg-merlin-bg px-3 py-2.5 sm:col-span-2"
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <ShoppingCart className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex min-w-0 flex-col">
                <dt className="text-[11px] uppercase tracking-eyebrow text-merlin-faint">
                  {isEditing ? "Estado actual" : "Estado inicial"}
                </dt>
                <dd className="truncate text-sm font-semibold text-merlin-ink">
                  {isEditing
                    ? (status ? SALE_STATUS_LABELS[status] : "Sin estado")
                    : SALE_STATUS_LABELS[SaleStatus.Oportunidad]}
                </dd>
                {isEditing && (
                  <dd className="text-xs text-merlin-muted">
                    El estado se cambia desde el listado de ventas.
                  </dd>
                )}
              </div>
            </div>
          </dl>
        </FormSection>
      </div>
    </div>
  )
}
