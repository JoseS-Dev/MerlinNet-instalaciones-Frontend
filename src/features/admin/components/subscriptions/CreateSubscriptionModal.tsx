import { Modal } from "@/components/ui/Modal"
import { useSubscriptionForm } from "@/features/admin/hooks/subscriptions/useSubscriptionForm"
import { SubscriptionForm } from "./SubscriptionForm"
import { SubscriptionFooter } from "./SubscriptionFooter"
import type { CreateSubscriptionDto } from "@/shared/types"

interface CreateSubscriptionModalProps {
  isOpen: boolean
  onClose: () => void
  onCreate: (subscription: CreateSubscriptionDto) => void
  isLoading: boolean
}

// Modal para crear un plan de suscripción
export function CreateSubscriptionModal({
  isOpen,
  onClose,
  isLoading,
  onCreate,
}: CreateSubscriptionModalProps) {
  const form = useSubscriptionForm({ onSubmit: onCreate })

  // Al cerrar se limpia el formulario para que la próxima apertura empiece en blanco
  const handleClose = () => {
    form.reset()
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nueva suscripción"
      description="Agrega un plan del catálogo para que los clientes puedan contratarlo."
      size="lg"
      className="md:max-w-4xl"
      footer={
        <SubscriptionFooter
          canSubmit={form.canSubmit}
          isLoading={isLoading}
          onClose={handleClose}
          mode="create"
        />
      }
    >
      <SubscriptionForm form={form} />
    </Modal>
  )
}
