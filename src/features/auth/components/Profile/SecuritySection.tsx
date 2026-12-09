import { ShieldCheck } from "lucide-react"
import { Card } from "@/components/ui/Card"
import { PasswordField } from "@/components/ui/PasswordField"
import { PasswordStrength } from "@/components/ui/PasswordStrength"

type SecuritySectionProps = {
  /** `true` cuando el formulario está en modo lectura. */
  disabled: boolean
  password: string
  confirmPassword: string
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  strengthBars: string[]
  strengthLabel?: string
  maxLength: number
}

const labelClassName = "text-sm font-medium text-merlin-ink"

// Cambio opcional de la contraseña desde el perfil
export function SecuritySection({
  disabled,
  password,
  confirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
  strengthBars,
  strengthLabel,
  maxLength,
}: SecuritySectionProps) {
  return (
    <Card as="section" className="flex flex-col gap-6 p-5 sm:p-7">
      <header className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-merlin
          border border-merlin-gold/30 bg-merlin-gold-soft text-merlin-gold-text"
        >
          <ShieldCheck className="size-5" strokeWidth={1.75} />
        </span>

        <div className="flex flex-col gap-1">
          <h2 className="font-display text-lg font-semibold text-merlin-ink">
            Seguridad
          </h2>

          <p className="text-sm leading-relaxed text-merlin-muted">
            Deja estos campos vacíos si solo quieres actualizar tus datos.
          </p>
        </div>
      </header>

      <div className="grid items-start gap-5 sm:grid-cols-2 sm:gap-x-5">
        <div className="flex min-w-0 flex-col gap-3">
          <PasswordField
            id="password"
            name="password"
            label="Nueva contraseña"
            autoComplete="new-password"
            placeholder="Tu nueva contraseña"
            maxLength={maxLength}
            disabled={disabled}
            labelClassName={labelClassName}
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
          />

          <PasswordStrength bars={strengthBars} label={strengthLabel} />
        </div>

        <PasswordField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirmar contraseña"
          autoComplete="new-password"
          placeholder="Repite tu nueva contraseña"
          maxLength={maxLength}
          disabled={disabled}
          labelClassName={labelClassName}
          value={confirmPassword}
          onChange={(event) => onConfirmPasswordChange(event.target.value)}
        />
      </div>

      <p
        className="rounded-merlin border border-merlin-line bg-merlin-bg px-4 py-3
        text-xs leading-relaxed text-merlin-faint"
      >
        La contraseña debe incluir al menos una mayúscula, una minúscula, un
        número y un símbolo.
      </p>
    </Card>
  )
}
