import type { ButtonHTMLAttributes, ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

export type IconButtonVariant = "ghost" | "solid" | "danger" | "outline"

export type IconButtonSize = "sm" | "md" | "lg"

export type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> & {
  /** Texto accesible del botón. Es obligatorio: el botón no tiene contenido visible. */
  label: string
  variant?: IconButtonVariant
  size?: IconButtonSize
  children: ReactNode
}

const iconButtonBase =
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40"

const iconButtonVariants: Record<IconButtonVariant, string> = {
  ghost:
    "text-merlin-muted hover:bg-merlin-accent-soft hover:text-merlin-accent focus-visible:outline-merlin-accent",
  solid:
    "bg-merlin-accent-2 text-merlin-ink hover:bg-merlin-accent hover:text-merlin-surface focus-visible:outline-merlin-gold-bright",
  danger:
    "text-merlin-muted hover:bg-merlin-danger-soft hover:text-merlin-danger focus-visible:outline-merlin-danger",
  outline:
    "border border-merlin-line bg-merlin-surface text-merlin-ink hover:border-merlin-accent hover:text-merlin-accent focus-visible:outline-merlin-accent",
}

const iconButtonSizes: Record<IconButtonSize, string> = {
  sm: "h-9 w-9",
  md: "h-10 w-10",
  lg: "h-12 w-12",
}

export function IconButton({
  label,
  variant = "ghost",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        iconButtonBase,
        iconButtonVariants[variant],
        iconButtonSizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
