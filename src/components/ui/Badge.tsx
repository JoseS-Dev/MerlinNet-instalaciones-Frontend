import type { ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

export type BadgeVariant =
  | "accent"
  | "gold"
  | "neutral"
  | "success"
  | "danger"

export type BadgeSize = "sm" | "md"

export type BadgeProps = {
  variant?: BadgeVariant
  size?: BadgeSize
  /** Punto de color a la izquierda del texto (estado, categoría). */
  dot?: boolean
  /** Clase del punto cuando `dot` está activo. */
  dotClassName?: string
  className?: string
  children: ReactNode
}

const badgeVariants: Record<BadgeVariant, string> = {
  accent: "border-merlin-accent/40 bg-merlin-accent-soft text-merlin-ink",
  gold: "border-merlin-gold/40 bg-merlin-gold-soft text-merlin-gold-text",
  neutral: "border-merlin-line bg-merlin-bg text-merlin-muted",
  success: "border-merlin-success/40 bg-merlin-success-soft text-merlin-ink",
  danger: "border-merlin-danger/40 bg-merlin-danger-soft text-merlin-danger",
}

const badgeSizes: Record<BadgeSize, string> = {
  sm: "px-2.5 py-0.5 text-xs",
  md: "px-3 py-1 text-xs",
}

export function Badge({
  variant = "accent",
  size = "md",
  dot = false,
  dotClassName,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-pill border font-medium",
        badgeVariants[variant],
        badgeSizes[size],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("h-2 w-2 rounded-full", dotClassName)}
        />
      )}

      {children}
    </span>
  )
}
