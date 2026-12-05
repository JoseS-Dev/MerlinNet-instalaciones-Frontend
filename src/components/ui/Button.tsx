import type { ButtonHTMLAttributes, ReactNode } from "react"
import { cn } from "@/shared/lib/cn"
import { Spinner } from "@/shared/ui/Spinner"
import { buttonVariants } from "@/shared/ui/buttonVariants"
import type {
  ButtonSize,
  ButtonVariant,
} from "@/shared/ui/buttonVariants"

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  startIcon?: ReactNode
  endIcon?: ReactNode
  isLoading?: boolean
  /** Texto mostrado mientras `isLoading` está activo. Por defecto, `children`. */
  loadingLabel?: string
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  startIcon,
  endIcon,
  isLoading = false,
  loadingLabel,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        buttonVariants({ variant, size, fullWidth }),
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <>
          <Spinner size="sm" />
          {loadingLabel ?? children}
        </>
      ) : (
        <>
          {startIcon}
          {children}
          {endIcon}
        </>
      )}
    </button>
  )
}