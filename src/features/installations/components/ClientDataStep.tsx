import {
  CalendarDays,
  CreditCard,
  Fingerprint,
  Mail,
  Phone,
  UserRound,
  UsersRound,
} from "lucide-react"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { useEquipmentsList } from "@/shared/hooks/useEquipment"
import { useSubscriptionsList } from "@/features/admin/hooks/subscriptions/useSubscriptions"
import { IdentificationUpload } from "@/features/installations/components/IdentificationUpload"
import { SaleLinkPicker } from "@/features/installations/components/SaleLinkPicker"
import type { InstallationWizardState } from "@/features/installations/hooks/useInstallationWizard"
import { FormSection } from "@/features/installations/components/FormSection"
import { formatPrice } from "@/shared/lib/function"

interface ClientDataStepProps {
  wizard: InstallationWizardState
}

// Etiqueta algo más grande que el estilo por defecto, para este formulario
const LABEL_CLASS = "text-[15px] font-medium"

/**
 * Primer paso del asistente: datos del cliente, plan, cuadrilla y foto
 * de la cédula con vista previa.
 *
 * En escritorio los datos personales y la cuadrilla van en una fila, y la
 * foto de la cédula ocupa todo el ancho debajo, para aprovechar el espacio
 * del panel sin hacer scroll.
 */
export function ClientDataStep({ wizard }: ClientDataStepProps) {
  const {
    form,
    updateField,
    fieldError,
    limits,
    photo,
    photoPreview,
    photoError,
    selectPhoto,
    isLinkedToSale,
  } = wizard

  const { subscriptions } = useSubscriptionsList({ page: 1, limit: 100 })
  const { equipments } = useEquipmentsList({ page: 1, limit: 100 })

  const planOptions = subscriptions.map((plan) => ({
    value: String(plan.id),
    label: `${plan.name} — ${formatPrice(plan.price)}`,
  }))

  const teamOptions = equipments.map((team) => ({
    value: String(team.id),
    label: team.nameTeam,
  }))

  const selectedPlan = subscriptions.find(
    (plan) => String(plan.id) === form.subscriptionPlanId,
  )
  const selectedTeam = equipments.find((team) => String(team.id) === form.teamId)

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Venta asociada: rellena el cliente y la dirección de los pasos 1 y 2 */}
      <SaleLinkPicker wizard={wizard} />

      {/* Fila superior: datos personales + plan y cuadrilla */}
      <div className="grid gap-4 lg:grid-cols-12">
        <FormSection
          title="Datos del cliente"
          description={
            isLinkedToSale
              ? "Datos tomados de la venta asociada: no se pueden editar."
              : "Información personal de la persona que contrata el servicio."
          }
          className="lg:col-span-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Nombre completo"
              htmlFor="client-name"
              required
              error={fieldError("nameClient")}
              labelClassName={LABEL_CLASS}
              className="sm:col-span-2"
            >
              <Input
                id="client-name"
                value={form.nameClient}
                onChange={(event) => updateField("nameClient", event.target.value)}
                maxLength={limits.nameLimit}
                placeholder="Por ejemplo: Juan Pérez"
                autoComplete="off"
                readOnly={isLinkedToSale}
                invalid={Boolean(fieldError("nameClient"))}
                startIcon={<UserRound className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Identificación"
              htmlFor="client-identification"
              required
              error={fieldError("identificationClient")}
              labelClassName={LABEL_CLASS}
            >
              <Input
                id="client-identification"
                value={form.identificationClient}
                onChange={(event) =>
                  updateField("identificationClient", event.target.value.toUpperCase())
                }
                maxLength={limits.identificationLimit}
                placeholder="V-12345678"
                autoComplete="off"
                readOnly={isLinkedToSale}
                invalid={Boolean(fieldError("identificationClient"))}
                startIcon={<Fingerprint className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Fecha de nacimiento"
              htmlFor="client-birthdate"
              required
              error={fieldError("dateOfBirth")}
              labelClassName={LABEL_CLASS}
            >
              <Input
                id="client-birthdate"
                type="date"
                value={form.dateOfBirth}
                max={limits.maxBirthDate}
                onChange={(event) => updateField("dateOfBirth", event.target.value)}
                readOnly={isLinkedToSale}
                invalid={Boolean(fieldError("dateOfBirth"))}
                startIcon={<CalendarDays className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Correo electrónico"
              htmlFor="client-email"
              required
              error={fieldError("emailClient")}
              labelClassName={LABEL_CLASS}
              className="sm:col-span-2"
            >
              <Input
                id="client-email"
                type="email"
                value={form.emailClient}
                onChange={(event) => updateField("emailClient", event.target.value)}
                maxLength={limits.emailLimit}
                placeholder="cliente@correo.com"
                autoComplete="off"
                readOnly={isLinkedToSale}
                invalid={Boolean(fieldError("emailClient"))}
                startIcon={<Mail className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Teléfono principal"
              htmlFor="client-phone"
              required
              error={fieldError("mainPhoneNumber")}
              labelClassName={LABEL_CLASS}
            >
              <Input
                id="client-phone"
                value={form.mainPhoneNumber}
                onChange={(event) =>
                  updateField(
                    "mainPhoneNumber",
                    event.target.value.replace(/^(?:[0-9] ?){6,14}[0-9]$/, "").slice(0, 13),
                  )
                }
                placeholder="04144204521"
                autoComplete="off"
                readOnly={isLinkedToSale}
                invalid={Boolean(fieldError("mainPhoneNumber"))}
                startIcon={<Phone className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Teléfono secundario (opcional)"
              htmlFor="client-secondary-phone"
              error={fieldError("secondaryPhoneNumber")}
              labelClassName={LABEL_CLASS}
            >
              <Input
                id="client-secondary-phone"
                value={form.secondaryPhoneNumber}
                onChange={(event) =>
                  updateField(
                    "secondaryPhoneNumber",
                    event.target.value.replace(/^(?:[0-9] ?){6,14}[0-9]$/, "").slice(0, 13),
                  )
                }
                placeholder="4249876543"
                autoComplete="off"
                readOnly={isLinkedToSale}
                invalid={Boolean(fieldError("secondaryPhoneNumber"))}
                startIcon={<Phone className="size-4" strokeWidth={1.75} />}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection
          title="Plan y cuadrilla"
          description="Plan contratado y equipo técnico responsable."
          className="lg:col-span-5"
        >
          <div className="grid gap-4">
            <Field label="Plan (opcional)" htmlFor="client-plan" labelClassName={LABEL_CLASS}>
              <Select
                id="client-plan"
                value={form.subscriptionPlanId}
                onChange={(event) => updateField("subscriptionPlanId", event.target.value)}
                placeholder="Sin plan asignado"
                options={planOptions}
              />
            </Field>

            <Field
              label="Cuadrilla"
              htmlFor="client-team"
              required
              error={fieldError("teamId")}
              labelClassName={LABEL_CLASS}
            >
              <Select
                id="client-team"
                value={form.teamId}
                onChange={(event) => updateField("teamId", event.target.value)}
                placeholder="Selecciona una cuadrilla"
                options={teamOptions}
                invalid={Boolean(fieldError("teamId"))}
              />
            </Field>
          </div>

          {/* Resumen de lo seleccionado */}
          <dl className="mt-auto grid gap-2.5 sm:grid-cols-2">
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
                <UsersRound className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex min-w-0 flex-col">
                <dt className="text-[11px] uppercase tracking-eyebrow text-merlin-faint">
                  Cuadrilla
                </dt>
                <dd className="truncate text-sm font-semibold text-merlin-ink">
                  {selectedTeam?.nameTeam ?? "Sin cuadrilla"}
                </dd>
              </div>
            </div>
          </dl>
        </FormSection>
      </div>

      {/* Foto de la cédula, a todo el ancho debajo de la fila */}
      <FormSection
        title="Foto de la cédula"
        description="Sube una foto legible del documento de identidad del cliente."
        className="lg:flex-1"
      >
        <IdentificationUpload
          file={photo}
          previewUrl={photoPreview}
          error={photoError ?? undefined}
          onSelect={selectPhoto}
        />
      </FormSection>
    </div>
  )
}
