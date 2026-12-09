import { Check, Info } from "lucide-react"
import { Button } from "@/components/ui/Button"

type ProfileSaveBarProps = {
  editing: boolean
  /** `true` mientras se guarda la información del perfil. */
  isLoading?: boolean
}

// Barra inferior con la acción de guardar los cambios
export function ProfileSaveBar({
  editing,
  isLoading = false,
}: ProfileSaveBarProps) {
  return (
    <footer
      className="flex flex-col gap-4 rounded-merlin border border-merlin-line
      bg-merlin-surface p-4 shadow-merlin-sm sm:flex-row sm:items-center
      sm:justify-between sm:px-5"
    >
      <p className="flex items-start gap-2 text-sm leading-relaxed text-merlin-muted">
        <Info
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-merlin-faint"
          strokeWidth={1.75}
        />

        {editing
          ? "Revisa los cambios antes de guardarlos."
          : "Activa «Editar perfil» para modificar tus datos."}
      </p>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={!editing || isLoading}
        isLoading={isLoading}
        loadingLabel="Guardando…"
        className="w-full shrink-0 sm:w-auto"
        startIcon={
          <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
        }
      >
        Guardar cambios
      </Button>
    </footer>
  )
}
