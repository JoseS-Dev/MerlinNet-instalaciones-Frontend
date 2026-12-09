import { Mail, Phone, UserRound } from "lucide-react"
import { Card } from "@/components/ui/Card"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import type { ProfileAccountValues } from "@/features/auth/hooks/auth/users/useProfileForm"

type PersonalInfoSectionProps = {
  disabled: boolean
  values: ProfileAccountValues
  onChange: (field: keyof ProfileAccountValues, value: string) => void
}

const labelClassName = "text-sm font-medium text-merlin-ink"

// Datos personales del usuario autenticado
export function PersonalInfoSection({
  disabled,
  values,
  onChange,
}: PersonalInfoSectionProps) {
  return (
    <Card as="section" className="flex flex-col gap-6 p-5 sm:p-7">
      <header className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-merlin
          border border-merlin-accent/30 bg-merlin-accent-soft text-merlin-accent"
        >
          <UserRound className="size-5" strokeWidth={1.75} />
        </span>

        <div className="flex flex-col gap-1">
          <h2 className="font-display text-lg font-semibold text-merlin-ink">
            Datos personales
          </h2>

          <p className="text-sm leading-relaxed text-merlin-muted">
            Esta es la información con la que te contactamos y te identificamos
            en el equipo.
          </p>
        </div>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-5">
        <Field label="Nombre" htmlFor="firstName" labelClassName={labelClassName}>
          <Input
            id="firstName"
            name="firstName"
            type="text"
            size="lg"
            autoComplete="given-name"
            placeholder="Tu nombre"
            maxLength={50}
            disabled={disabled}
            value={values.firstName}
            onChange={(event) => onChange("firstName", event.target.value)}
            startIcon={
              <UserRound
                aria-hidden="true"
                className="h-4 w-4 text-merlin-faint"
                strokeWidth={1.75}
              />
            }
          />
        </Field>

        <Field label="Apellido" htmlFor="lastName" labelClassName={labelClassName}>
          <Input
            id="lastName"
            name="lastName"
            type="text"
            size="lg"
            autoComplete="family-name"
            placeholder="Tu apellido"
            maxLength={50}
            disabled={disabled}
            value={values.lastName}
            onChange={(event) => onChange("lastName", event.target.value)}
          />
        </Field>

        <Field
          label="Correo electrónico"
          htmlFor="email"
          labelClassName={labelClassName}
          hint="Lo usas para iniciar sesión."
        >
          <Input
            id="email"
            name="email"
            type="email"
            size="lg"
            autoComplete="email"
            placeholder="tu@merlinnet.com.ve"
            maxLength={100}
            disabled={disabled}
            value={values.email}
            onChange={(event) => onChange("email", event.target.value)}
            startIcon={
              <Mail
                aria-hidden="true"
                className="h-4 w-4 text-merlin-faint"
                strokeWidth={1.75}
              />
            }
          />
        </Field>

        <Field
          label="Número de teléfono"
          htmlFor="phone"
          labelClassName={labelClassName}
          hint="Opcional. Escríbelo en formato internacional, con el código de país."
        >
          <Input
            id="phone"
            name="phone"
            type="tel"
            size="lg"
            autoComplete="tel"
            placeholder="+58 414 000 0000"
            maxLength={20}
            disabled={disabled}
            value={values.phone}
            onChange={(event) => onChange("phone", event.target.value)}
            startIcon={
              <Phone
                aria-hidden="true"
                className="h-4 w-4 text-merlin-faint"
                strokeWidth={1.75}
              />
            }
          />
        </Field>
      </div>
    </Card>
  )
}
