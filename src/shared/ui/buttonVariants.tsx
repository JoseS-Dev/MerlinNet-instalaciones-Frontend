import { cn } from "@/shared/lib/cn"

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "danger"
  | "pill"
  | "ghost"

export type ButtonSize = "sm" | "md" | "lg"

export type ButtonVariantsOptions = {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

const buttonBase =
  "inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-inherit disabled:hover:text-inherit"

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "rounded-merlin bg-merlin-accent-2 text-merlin-ink hover:bg-merlin-accent hover:text-merlin-surface focus-visible:outline-merlin-gold-bright",
  secondary:
    "rounded-merlin border border-merlin-line bg-merlin-surface text-merlin-ink hover:border-merlin-accent hover:text-merlin-accent focus-visible:outline-merlin-accent",
  outline:
    "rounded-merlin border border-merlin-accent text-merlin-accent hover:bg-merlin-accent hover:text-merlin-surface focus-visible:outline-merlin-accent",
  danger:
    "rounded-merlin border border-merlin-danger/40 bg-merlin-surface text-merlin-danger hover:bg-merlin-danger-soft focus-visible:outline-merlin-danger",
  pill:
    "rounded-pill bg-merlin-accent-soft font-medium text-merlin-ink hover:bg-merlin-accent hover:text-merlin-surface focus-visible:outline-merlin-accent",
  ghost:
    "rounded-pill text-merlin-muted hover:text-merlin-ink focus-visible:outline-merlin-accent",
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
}

/**
 * Devuelve las clases de un botón según su variante y tamaño.
 * Se exporta aparte del componente para reutilizar el mismo diseño en `Link`
 * y `a`, que no pueden usar `Button` directamente.
 */
export function buttonVariants({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: ButtonVariantsOptions = {}) {
  return cn(
    buttonBase,
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
  )
}