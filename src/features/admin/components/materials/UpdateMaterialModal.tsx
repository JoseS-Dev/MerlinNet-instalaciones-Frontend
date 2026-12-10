import { Modal } from "@/components/ui/Modal"
import { useMaterialForm } from "@/features/admin/hooks/materials/material/useMaterialForm"
import type { Material, UpdatedMaterialDto } from "@/shared/types"
import { MaterialFooter } from "./MaterialFooter"
import { MaterialForm } from "./MaterialForm"

interface UpdateMaterialModalProps {
  onClose: () => void
  onUpdate: (id: number, material: UpdatedMaterialDto) => void
  isLoading: boolean
  /** Material que se va a actualizar. */
  material: Material
}

// Modal para editar un material existente
export function UpdateMaterialModal({
  onClose,
  onUpdate,
  isLoading,
  material,
}: UpdateMaterialModalProps) {
  const form = useMaterialForm({
    initialValues: material,
    onSubmit: (values) => onUpdate(material.id, values),
  })

  // Al cerrar se vuelve a los valores originales del material
  const handleClose = () => {
    form.reset()
    onClose()
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title="Actualizar material"
      description="Modifica los detalles del material del catálogo."
      size="md"
      className="md:max-w-3xl"
      footer={
        <MaterialFooter
          canSubmit={form.canSubmit}
          isLoading={isLoading}
          onClose={handleClose}
          mode="update"
        />
      }
    >
      <MaterialForm form={form} disabled={isLoading} />
    </Modal>
  )
}
