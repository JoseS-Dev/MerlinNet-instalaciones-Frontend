import { Mail, MailCheck, Phone } from "lucide-react"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { ROLES } from "@/shared/config/common"
import { UserRole } from "@/shared/config/enum"
import type { CreateUserFormState } from "@/features/admin/hooks/users/useCreateUserForm"

interface CreateUserFormProps {
  form: CreateUserFormState
  disabled?: boolean
}

const ROLE_OPTIONS = ROLES.map((role) => ({
  value: role.value,
  label: role.label,
}))

// Formulario de creación de un usuario del equipo
export function CreateUserForm({ form, disabled = false }: CreateUserFormProps) {
  const emailError =
    form.email.length > 0 && !form.isValidEmail
      ? "Introduce un correo válido"
      : undefined

  return (
    <form
      id="create-user-form"
      onSubmit={form.handleSubmit}
      className="grid gap-5 px-5 py-6 sm:px-7 md:grid-cols-2"
    >
      <Field label="Nombre" htmlFor="user-first-name" required>
        <Input
          id="user-first-name"
          value={form.firstName}
          onChange={(event) => form.setFirstName(event.target.value)}
          placeholder="Ana"
          maxLength={50}
          disabled={disabled}
          autoComplete="off"
        />
      </Field>

      <Field label="Apellido" htmlFor="user-last-name" required>
        <Input
          id="user-last-name"
          value={form.lastName}
          onChange={(event) => form.setLastName(event.target.value)}
          placeholder="Pérez"
          maxLength={50}
          disabled={disabled}
          autoComplete="off"
        />
      </Field>

      <Field
        label="Correo"
        htmlFor="user-email"
        required
        error={emailError}
        hint="Aquí llegan el correo de bienvenida y el enlace de contraseña."
      >
        <Input
          id="user-email"
          type="email"
          value={form.email}
          onChange={(event) => form.setEmail(event.target.value)}
          placeholder="ana.perez@merlinnet.com"
          maxLength={100}
          startIcon={
            <Mail aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          }
          invalid={Boolean(emailError)}
          disabled={disabled}
          autoComplete="off"
        />
      </Field>

      <Field
        label="Teléfono"
        htmlFor="user-phone"
        hint="Opcional. Escríbelo en formato internacional, con el código de país."
      >
        <Input
          id="user-phone"
          type="tel"
          value={form.phone}
          onChange={(event) => form.setPhone(event.target.value)}
          placeholder="+58 414 000 0000"
          maxLength={20}
          startIcon={
            <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          }
          disabled={disabled}
          autoComplete="off"
        />
      </Field>

      <Field
        label="Rol"
        htmlFor="user-role"
        required
        className="md:col-span-2"
        hint="El rol define a qué panel y acciones tendrá acceso."
      >
        <Select
          id="user-role"
          value={form.role}
          onChange={(event) => form.setRole(event.target.value as UserRole)}
          options={ROLE_OPTIONS}
          disabled={disabled}
        />
      </Field>

      <div className="flex items-start gap-3 rounded-merlin border border-merlin-line bg-merlin-bg p-4 md:col-span-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-merlin-accent-soft text-merlin-accent">
          <MailCheck
            aria-hidden="true"
            className="h-5 w-5"
            strokeWidth={1.75}
          />
        </span>

        <p className="text-sm leading-relaxed text-merlin-muted">
          Al crear el usuario se le envían{" "}
          <span className="font-medium text-merlin-ink">2 correos</span>: uno de
          bienvenida y otro con el enlace para establecer su contraseña.
        </p>
      </div>
    </form>
  )
}
