import type { InputHTMLAttributes, ReactNode } from "react"
import { Check } from "lucide-react"
import { cn } from "@/shared/lib/cn"

export type CheckBoxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  /** Texto visible de la casilla. Si se omite, el control es sólo el cuadro. */
  label?: ReactNode
  /** Texto de ayuda bajo la casilla. */
  hint?: ReactNode
  invalid?: boolean
  className?: string
}

export function CheckBox({
  label,
  hint,
  invalid = false,
  className,
  id,
  ...props
}: CheckBoxProps) {
  const control = (
    <span className="relative grid h-5 w-5 shrink-0 place-items-center">
      <input
        id={id}
        type="checkbox"
        aria-invalid={invalid || undefined}
        className={cn(
          "peer h-5 w-5 cursor-pointer appearance-none rounded-md border",
          "border-merlin-line-2 bg-merlin-surface transition-colors duration-200",
          "checked:border-merlin-accent checked:bg-merlin-accent",
          "hover:border-merlin-accent/60 disabled:cursor-not-allowed",
          "disabled:border-merlin-line disabled:bg-merlin-surface-alt",
          "focus-visible:outline-2 focus-visible:outline-offset-2",
          "focus-visible:outline-merlin-accent",
          invalid && "border-merlin-danger",
        )}
        {...props}
      />

      <Check
        aria-hidden="true"
        className="pointer-events-none absolute h-3.5 w-3.5 text-merlin-surface
        opacity-0 transition-opacity duration-200 peer-checked:opacity-100"
        strokeWidth={3}
      />
    </span>
  )

  if (!label) {
    return control
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-2.5 text-sm
        text-merlin-ink transition-colors duration-200 hover:text-merlin-accent
        has-disabled:cursor-not-allowed has-disabled:text-merlin-muted"
      >
        {control}
        <span className="font-medium">{label}</span>
      </label>

      {hint && <p className="text-xs text-merlin-faint">{hint}</p>}
    </div>
  )
}