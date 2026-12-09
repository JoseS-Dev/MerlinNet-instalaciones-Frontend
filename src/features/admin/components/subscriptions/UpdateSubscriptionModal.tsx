import { Modal } from "@/components/ui/Modal"
import { useSubscriptionForm } from "@/features/admin/hooks/subscriptions/useSubscriptionForm"
import { SubscriptionForm } from "./SubscriptionForm"
import { SubscriptionFooter } from "./SubscriptionFooter"
import type { Subscription, UpdateSubscriptionDto } from "@/shared/types"

interface UpdateSubscriptionModalProps {
  isOpen: boolean
  onClose: () => void
  onUpdate: (id: number, data: UpdateSubscriptionDto) => void
  isLoading: boolean
  /** La suscripción que se va a actualizar. */
  subscription: Subscription | null
}

// Modal para actualizar un plan de suscripción existente
export function UpdateSubscriptionModal({
  isOpen,
  onClose,
  onUpdate,
  isLoading,
  subscription,
}: UpdateSubscriptionModalProps) {
  // El componente se monta con la suscripción seleccionada, así que los valores
  // iniciales se leen una sola vez.
  const form = useSubscriptionForm({
    initialValues: subscription,
    onSubmit: (values) => {
      if (!subscription) return

      onUpdate(subscription.id, values)
    },
  })

  // Al cerrar se limpia el formulario para que la próxima apertura empiece en blanco
  const handleClose = () => {
    form.reset()
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Actualizar suscripción"
      description="Modifica los detalles del plan del catálogo."
      size="lg"
      className="md:max-w-4xl"
      footer={
        <SubscriptionFooter
          canSubmit={form.canSubmit}
          isLoading={isLoading}
          onClose={handleClose}
          mode="update"
        />
      }
    >
      <SubscriptionForm form={form} />
    </Modal>
  )
}
