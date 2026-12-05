import type { ElementType, ReactNode } from "react"
import { cn } from "@/shared/lib/cn"

export type CardVariant = "surface" | "raised" | "outline" | "flat"

export type CardProps = {
  variant?: CardVariant
  /** Elemento HTML a renderizar. Por defecto `div`. */
  as?: ElementType
  className?: string
  children: ReactNode
}

const cardVariants: Record<CardVariant, string> = {
  surface:
    "rounded-merlin border border-merlin-line bg-merlin-surface shadow-merlin-sm",
  raised:
    "rounded-merlin border border-merlin-line bg-merlin-surface shadow-merlin-lg",
  outline: "rounded-merlin border border-merlin-line bg-transparent",
  flat: "rounded-merlin border border-merlin-line bg-merlin-bg",
}

export function Card({
  variant = "surface",
  as: Component = "div",
  className,
  children,
}: CardProps) {
  return (
    <Component className={cn(cardVariants[variant], className)}>
      {children}
    </Component>
  )
}