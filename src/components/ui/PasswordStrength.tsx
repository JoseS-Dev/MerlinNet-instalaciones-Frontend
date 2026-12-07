import { cn } from "@/shared/lib/cn"

export type PasswordStrengthProps = {
  bars: string[]
  label?: string
  className?: string
}

/**
 * Indicador visual de la fuerza de una contraseña.
 * Las barras comunican el progreso y el texto el nivel, para que no dependa
 * solo del color.
 */
export function PasswordStrength({
  bars,
  label,
  className,
}: PasswordStrengthProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)} aria-live="polite">
      <div className="flex gap-1.5">
        {bars.map((barClass, index) => (
          <span
            key={index}
            className={cn("h-1.5 flex-1 rounded-full", barClass)}
          />
        ))}
      </div>

      <p className="text-xs text-merlin-muted">
        {label ||
          "Combina letras, números y símbolos para reforzar la contraseña."}
      </p>
    </div>
  )
}