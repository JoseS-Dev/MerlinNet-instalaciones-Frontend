import { Button } from "@/components/ui/Button"

interface TeamFooterProps {
  canSubmit: boolean
  isLoading: boolean
  onClose: () => void
  mode?: "create" | "update"
}

// Pie de la modal con las acciones de cancelar y enviar
export function TeamFooter({
  canSubmit,
  isLoading,
  onClose,
  mode = "create",
}: TeamFooterProps) {
  const isCreate = mode === "create"

  return (
    <>
      <p className="text-md leading-relaxed text-merlin-faint">
        {isCreate
          ? canSubmit
            ? "La cuadrilla quedará disponible para asignarla a las instalaciones."
            : "Escribe el nombre de la cuadrilla para continuar."
          : canSubmit
            ? "Los cambios se aplicarán a la cuadrilla y a sus integrantes."
            : "El nombre de la cuadrilla no puede quedar vacío."}
      </p>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancelar
        </Button>

        <Button
          type="submit"
          form="team-form"
          disabled={!canSubmit}
          isLoading={isLoading}
          loadingLabel={isCreate ? "Creando…" : "Actualizando…"}
        >
          {isCreate ? "Agregar cuadrilla" : "Actualizar cuadrilla"}
        </Button>
      </div>
    </>
  )
}
