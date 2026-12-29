import {
  CalendarDays,
  Fingerprint,
  Mail,
  Phone,
  UserRound,
} from "lucide-react"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { IdentificationUpload } from "@/features/installations/components/IdentificationUpload"
import { FORM_LABEL_CLASS, FormSection } from "@/features/installations/components/FormSection"
import type { SaleWizardState } from "@/features/seller/hooks/sale/useSaleWizard"
import {
  EMAIL_LIMIT,
  IDENTIFICATION_LIMIT,
  NAME_LIMIT,
  TODAY_ISO,
} from "@/shared/config/constant"

interface SaleClientStepProps {
  wizard: SaleWizardState
}

/**
 * Primer paso del asistente de ventas: datos personales del cliente y foto de
 * su cédula con vista previa.
 *
 * Es el mismo bloque que el primer paso de las instalaciones, sin la
 * cuadrilla (en las ventas el técnico se asigna al crear la instalación).
 */
export function SaleClientStep({ wizard }: SaleClientStepProps) {
  const { form, updateField, fieldError, photo, photoPreview, photoError, selectPhoto } =
    wizard

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <FormSection
        title="Datos del cliente"
        description="Información personal de la persona que contrata el servicio."
        className="lg:flex-1"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Nombre completo"
            htmlFor="sale-client-name"
            required
            error={fieldError("nameClient")}
            labelClassName={FORM_LABEL_CLASS}
            className="sm:col-span-2"
          >
            <Input
              id="sale-client-name"
              value={form.nameClient}
              onChange={(event) => updateField("nameClient", event.target.value)}
              maxLength={NAME_LIMIT}
              placeholder="Por ejemplo: Juan Pérez"
              autoComplete="off"
              invalid={Boolean(fieldError("nameClient"))}
              startIcon={<UserRound className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Identificación"
            htmlFor="sale-client-identification"
            required
            error={fieldError("identificationClient")}
            labelClassName={FORM_LABEL_CLASS}
          >
            <Input
              id="sale-client-identification"
              value={form.identificationClient}
              onChange={(event) =>
                updateField("identificationClient", event.target.value.toUpperCase())
              }
              maxLength={IDENTIFICATION_LIMIT}
              placeholder="V-12345678"
              autoComplete="off"
              invalid={Boolean(fieldError("identificationClient"))}
              startIcon={<Fingerprint className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Fecha de nacimiento"
            htmlFor="sale-client-birthdate"
            required
            error={fieldError("dateOfBirth")}
            labelClassName={FORM_LABEL_CLASS}
          >
            <Input
              id="sale-client-birthdate"
              type="date"
              value={form.dateOfBirth}
              max={TODAY_ISO}
              onChange={(event) => updateField("dateOfBirth", event.target.value)}
              invalid={Boolean(fieldError("dateOfBirth"))}
              startIcon={<CalendarDays className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Correo electrónico"
            htmlFor="sale-client-email"
            required
            error={fieldError("emailClient")}
            labelClassName={FORM_LABEL_CLASS}
            className="sm:col-span-2"
          >
            <Input
              id="sale-client-email"
              type="email"
              value={form.emailClient}
              onChange={(event) => updateField("emailClient", event.target.value)}
              maxLength={EMAIL_LIMIT}
              placeholder="cliente@correo.com"
              autoComplete="off"
              invalid={Boolean(fieldError("emailClient"))}
              startIcon={<Mail className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Teléfono principal"
            htmlFor="sale-client-phone"
            required
            error={fieldError("mainPhoneNumber")}
            labelClassName={FORM_LABEL_CLASS}
          >
            <Input
              id="sale-client-phone"
              value={form.mainPhoneNumber}
              onChange={(event) =>
                updateField(
                  "mainPhoneNumber",
                  event.target.value.replace(/^(?:[0-9] ?){6,14}[0-9]$/, "").slice(0, 13),
                )
              }
              placeholder="04144204521"
              autoComplete="off"
              invalid={Boolean(fieldError("mainPhoneNumber"))}
              startIcon={<Phone className="size-4" strokeWidth={1.75} />}
            />
          </Field>

          <Field
            label="Teléfono secundario (opcional)"
            htmlFor="sale-client-secondary-phone"
            error={fieldError("secondaryPhoneNumber")}
            labelClassName={FORM_LABEL_CLASS}
          >
            <Input
              id="sale-client-secondary-phone"
              value={form.secondaryPhoneNumber}
              onChange={(event) =>
                updateField(
                  "secondaryPhoneNumber",
                  event.target.value.replace(/^(?:[0-9] ?){6,14}[0-9]$/, "").slice(0, 13),
                )
              }
              placeholder="4249876543"
              autoComplete="off"
              invalid={Boolean(fieldError("secondaryPhoneNumber"))}
              startIcon={<Phone className="size-4" strokeWidth={1.75} />}
            />
          </Field>
        </div>
      </FormSection>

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
