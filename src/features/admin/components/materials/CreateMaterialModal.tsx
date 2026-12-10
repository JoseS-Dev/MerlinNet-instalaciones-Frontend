import { Modal } from "@/components/ui/Modal"
import { useMaterialForm } from "@/features/admin/hooks/materials/material/useMaterialForm"
import type { CreateMaterialDto } from "@/shared/types"
import { MaterialFooter } from "./MaterialFooter"
import { MaterialForm } from "./MaterialForm"

interface CreateMaterialModalProps {
  isOpen: boolean
  onClose: () => void
  onCreate: (material: CreateMaterialDto) => void
  isLoading: boolean
}

// Modal para registrar un material en el catálogo
export function CreateMaterialModal({
  isOpen,
  onClose,
  onCreate,
  isLoading,
}: CreateMaterialModalProps) {
  const form = useMaterialForm({ onSubmit: onCreate })

  // Al cerrar se limpia el formulario para que la próxima apertura empiece en blanco
  const handleClose = () => {
    form.reset()
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nuevo material"
      description="Registra un material en el catálogo para que el equipo pueda asignarlo a las instalaciones."
      size="md"
      className="md:max-w-3xl"
      footer={
        <MaterialFooter
          canSubmit={form.canSubmit}
          isLoading={isLoading}
          onClose={handleClose}
          mode="create"
        />
      }
    >
      <MaterialForm form={form} disabled={isLoading} />
    </Modal>
  )
}
