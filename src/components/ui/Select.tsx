import type { SelectHTMLAttributes, ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/shared/lib/cn"

export type SelectOption = {
  value: string
  label: string
  disabled?: boolean
}

export type SelectVariant = "default" | "pill"

export type SelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "children" | "size"
> & {
  size?: "sm" | "md" | "lg"
  variant?: SelectVariant
  /** Opciones del desplegable. También puedes pasar `children` con `option`/`optgroup`. */
  options?: SelectOption[]
  /** Texto de la primera opción sin valor (por ejemplo "Selecciona un plan"). */
  placeholder?: string
  invalid?: boolean
  children?: ReactNode
}

const selectSizes = {
  sm: "h-10 text-sm",
  md: "h-12 text-base",
  lg: "h-14 text-base",
} as const

const selectVariants: Record<SelectVariant, string> = {
  default:
    "rounded-merlin border border-merlin-line bg-merlin-bg pr-10 pl-3 focus:ring-2 focus:ring-merlin-accent/30 disabled:bg-merlin-surface-alt",
  pill:
    "rounded-pill border border-merlin-line-2 bg-merlin-surface pr-14 pl-5 focus:ring-4 focus:ring-merlin-accent/20 disabled:bg-merlin-bg",
}

/** Distancia del chevron al borde derecho, según la variante. */
const selectChevronOffsets: Record<SelectVariant, string> = {
  default: "right-3",
  pill: "right-5",
}

export function Select({
  size = "md",
  variant = "default",
  options,
  placeholder,
  invalid = false,
  className,
  children,
  ...props
}: SelectProps) {
  return (
    <div className="relative w-full">
      <select
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full appearance-none text-merlin-ink",
          "transition-colors duration-200 focus:border-merlin-accent",
          "focus:outline-none disabled:cursor-not-allowed",
          "disabled:border-merlin-line disabled:text-merlin-muted",
          selectVariants[variant],
          selectSizes[size],
          invalid &&
            "border-merlin-danger focus:border-merlin-danger focus:ring-merlin-danger/30",
          className,
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}

        {options?.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}

        {children}
      </select>

      <ChevronDown
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2",
          "text-merlin-muted",
          selectChevronOffsets[variant],
        )}
        strokeWidth={1.75}
      />
    </div>
  )
}
