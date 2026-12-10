import { Button } from "@/components/ui/Button"

interface MaterialFooterProps {
  canSubmit: boolean
  isLoading: boolean
  onClose: () => void
  mode: "create" | "update"
}

// Pie de la modal con las acciones de cancelar y enviar
export function MaterialFooter({
  canSubmit,
  isLoading,
  onClose,
  mode,
}: MaterialFooterProps) {
  const isCreate = mode === "create"

  return (
    <>
      <p className="text-sm leading-relaxed text-merlin-faint">
        {isCreate
          ? canSubmit
            ? "El material quedará disponible para asignarlo a las instalaciones."
            : "Escribe el nombre del material para continuar."
          : canSubmit
            ? "Los cambios se aplicarán a las instalaciones que usen este material."
            : "El nombre del material no puede quedar vacío."}
      </p>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancelar
        </Button>

        <Button
          type="submit"
          form="material-form"
          disabled={!canSubmit}
          isLoading={isLoading}
          loadingLabel={isCreate ? "Creando…" : "Actualizando…"}
        >
          {isCreate ? "Agregar material" : "Actualizar material"}
        </Button>
      </div>
    </>
  )
}
