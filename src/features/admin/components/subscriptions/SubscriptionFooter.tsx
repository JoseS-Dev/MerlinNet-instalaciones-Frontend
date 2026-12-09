import { Button } from "@/components/ui/Button"

interface SubscriptionFooterProps {
  canSubmit: boolean
  isLoading: boolean
  onClose: () => void
  mode: "create" | "update"
}

// Pie de la modal con las acciones de cancelar y enviar
export function SubscriptionFooter({
  canSubmit,
  isLoading,
  onClose,
  mode,
}: SubscriptionFooterProps) {
  const isCreate = mode === "create"

  return (
    <>
      <p className="text-sm leading-relaxed text-merlin-faint">
        {isCreate
          ? canSubmit
            ? "La suscripción quedará disponible para que los clientes la contraten."
            : "Completa el nombre y el precio para publicarla."
          : canSubmit
            ? "Los cambios se aplicarán a los clientes que tengan este plan."
            : "Completa el nombre y el precio para guardar los cambios."}
      </p>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>

        <Button
          type="submit"
          form="subscription-form"
          disabled={!canSubmit}
          isLoading={isLoading}
          loadingLabel={isCreate ? "Creando…" : "Actualizando…"}
        >
          {isCreate ? "Crear suscripción" : "Actualizar suscripción"}
        </Button>
      </div>
    </>
  )
}
