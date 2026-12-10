import { Modal } from "@/components/ui/Modal"
import { useTeamForm } from "@/features/admin/hooks/teams/equipments/useTeamForm"
import type { CreateEquipmentDto } from "@/shared/types"
import { TeamFooter } from "./TeamFooter"
import { TeamForm } from "./TeamForm"

interface CreateTeamModalProps {
  isOpen: boolean
  onClose: () => void
  onCreate: (team: CreateEquipmentDto) => void
  isLoading: boolean
}

// Modal para crear una cuadrilla de técnicos
export function CreateTeamModal({
  isOpen,
  onClose,
  onCreate,
  isLoading,
}: CreateTeamModalProps) {
  const form = useTeamForm({
    onSubmit: (values) =>
      onCreate({
        nameTeam: values.nameTeam,
        descriptionTeam: values.descriptionTeam ?? undefined,
        // Si no se eligieron técnicos, se omite el arreglo
        technicianIds:
          values.technicianIds.length > 0 ? values.technicianIds : undefined,
      }),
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
      title="Nueva cuadrilla"
      description="Crea un equipo de técnicos y asígnalo a las instalaciones."
      size="md"
      className="md:max-w-3xl"
      footer={
        <TeamFooter
          canSubmit={form.canSubmit}
          isLoading={isLoading}
          onClose={handleClose}
        />
      }
    >
      <TeamForm form={form} disabled={isLoading} />
    </Modal>
  )
}
