import type { ChangeEventHandler } from "react"
import { cn } from "@/shared/lib/cn"

export type TextAreaProps = {
  /** Contenido del campo. */
  value?: string
  defaultValue?: string
  onChange?: ChangeEventHandler<HTMLTextAreaElement>
  rows?: number
  placeholder?: string
  name?: string
  id?: string
  disabled?: boolean
  /** Muestra el valor sin permitir la edición (datos que vienen de otra entidad). */
  readOnly?: boolean
  required?: boolean
  maxLength?: number
  /** Marca el campo como inválido (borde y foco en rojo). */
  invalid?: boolean
  className?: string
}

export function TextArea({
  rows = 4,
  invalid = false,
  className,
  ...props
}: TextAreaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(
        "w-full resize-y rounded-merlin border border-merlin-line bg-merlin-bg",
        "px-3 py-3 text-base leading-relaxed text-merlin-ink",
        "placeholder:text-merlin-faint transition-colors duration-200",
        "focus:border-merlin-accent focus:outline-none focus:ring-2",
        "focus:ring-merlin-accent/30 disabled:cursor-not-allowed",
        "disabled:border-merlin-line disabled:bg-merlin-surface-alt",
        "disabled:text-merlin-muted",
        invalid &&
          "border-merlin-danger focus:border-merlin-danger focus:ring-merlin-danger/30",
        className,
      )}
      {...props}
    />
  )
}
