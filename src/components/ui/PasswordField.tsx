import { useId, useState } from "react"
import type { InputHTMLAttributes, ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/shared/lib/cn"

export type PasswordFieldVariant = "default" | "pill"

export type PasswordFieldSize = "sm" | "md" | "lg"

export type PasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label?: ReactNode
  /** Texto de ayuda bajo el campo. */
  hint?: ReactNode
  /** Mensaje de error. */
  error?: string
  invalid?: boolean
  variant?: PasswordFieldVariant
  size?: PasswordFieldSize
  /** Etiqueta accesible del botón que alterna la visibilidad. */
  showLabel?: string
  hideLabel?: string
  /** Clases extra de la etiqueta; permiten otro estilo de label por vista. */
  labelClassName?: string
  className?: string
}

const passwordFieldSizes = {
  sm: "h-10 text-sm",
  md: "h-12 text-base",
  lg: "h-14 text-base",
} as const

const passwordFieldVariants: Record<PasswordFieldVariant, string> = {
  default:
    "rounded-merlin border border-merlin-line bg-merlin-bg pr-11 pl-3 focus:ring-2 focus:ring-merlin-accent/30 disabled:bg-merlin-surface-alt",
  pill:
    "rounded-pill border border-merlin-line-2 bg-merlin-surface pr-14 pl-5 focus:ring-4 focus:ring-merlin-accent/20 disabled:bg-merlin-bg",
}

/** Tamaño y forma del botón que alterna la visibilidad. */
const passwordFieldToggles: Record<PasswordFieldVariant, string> = {
  default: "h-9 w-9 rounded-merlin",
  pill: "h-10 w-10 rounded-full",
}

export function PasswordField({
  label,
  hint,
  error,
  invalid = false,
  variant = "default",
  size = "md",
  showLabel = "Mostrar contraseña",
  hideLabel = "Ocultar contraseña",
  labelClassName,
  className,
  id,
  autoComplete = "current-password",
  ...props
}: PasswordFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const [isVisible, setIsVisible] = useState(false)

  const describedBy = error ? `${inputId}-error` : undefined

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {label && (
        <label
          htmlFor={inputId}
          className={cn("text-sm text-merlin-muted", labelClassName)}
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          id={inputId}
          type={isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          aria-invalid={invalid || Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full text-merlin-ink placeholder:text-merlin-faint",
            "transition-colors duration-200 focus:border-merlin-accent",
            "focus:outline-none disabled:cursor-not-allowed",
            "disabled:border-merlin-line disabled:text-merlin-muted",
            passwordFieldVariants[variant],
            passwordFieldSizes[size],
            invalid &&
              "border-merlin-danger focus:border-merlin-danger focus:ring-merlin-danger/30",
          )}
          {...props}
        />

        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? hideLabel : showLabel}
          aria-pressed={isVisible}
          className={cn(
            "absolute right-2 top-1/2 flex -translate-y-1/2 items-center",
            "justify-center text-merlin-muted transition-colors duration-200",
            "hover:text-merlin-accent focus-visible:outline-2 focus-visible:outline-offset-2",
            "focus-visible:outline-merlin-accent disabled:cursor-not-allowed",
            passwordFieldToggles[variant],
          )}
        >
          {isVisible ? (
            <EyeOff aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Eye aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-xs text-merlin-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-merlin-faint">{hint}</p>
      )}
    </div>
  )
}