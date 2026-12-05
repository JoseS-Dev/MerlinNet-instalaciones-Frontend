import type { InputHTMLAttributes, ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

export type InputSize = "sm" | "md" | "lg"

export type InputVariant = "default" | "pill"

export type InputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> & {
  size?: InputSize
  variant?: InputVariant
  /** Marca el campo como inválido (borde y foco en rojo). */
  invalid?: boolean
  /** Icono a la izquierda del campo, dentro del recuadro. */
  startIcon?: ReactNode
  /** Icono a la derecha del campo, dentro del recuadro. */
  endIcon?: ReactNode
}

const inputVariants: Record<InputVariant, string> = {
  default:
    "rounded-merlin border border-merlin-line bg-merlin-bg focus:border-merlin-accent focus:ring-2 focus:ring-merlin-accent/30",
  pill:
    "rounded-pill border border-merlin-line-2 bg-merlin-surface focus:border-merlin-accent focus:ring-4 focus:ring-merlin-accent/20 disabled:bg-merlin-bg",
}

const inputSizes: Record<InputSize, string> = {
  sm: "h-10 text-sm",
  md: "h-12 text-base",
  lg: "h-14 text-base",
}

export function Input({
  size = "md",
  variant = "default",
  invalid = false,
  startIcon,
  endIcon,
  className,
  type = "text",
  ...props
}: InputProps) {
  const hasIcons = Boolean(startIcon || endIcon)

  const input = (
    <input
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(
        "w-full text-merlin-ink placeholder:text-merlin-faint transition-colors",
        "duration-200 focus:outline-none disabled:cursor-not-allowed",
        "disabled:border-merlin-line disabled:bg-merlin-surface-alt",
        "disabled:text-merlin-muted",
        inputVariants[variant],
        inputSizes[size],
        startIcon && "pl-10",
        endIcon && "pr-10",
        !hasIcons && (variant === "default" ? "px-3" : "px-5"),
        invalid &&
          "border-merlin-danger focus:border-merlin-danger focus:ring-merlin-danger/30",
        className,
      )}
      {...props}
    />
  )

  if (!hasIcons) {
    return input
  }

  return (
    <div className="relative w-full">
      {startIcon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-merlin-faint"
        >
          {startIcon}
        </span>
      )}

      {input}

      {endIcon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-merlin-faint"
        >
          {endIcon}
        </span>
      )}
    </div>
  )
}