import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { useTeamForm } from "@/features/admin/hooks/teams/equipments/useTeamForm"
import { useTeamMembers } from "@/features/admin/hooks/teams/equipments/useTeamMembers"
import type { Equipment, UpdateEquipmentDto, User } from "@/shared/types"
import { TeamFooter } from "./TeamFooter"
import { TeamForm } from "./TeamForm"

interface UpdateTeamModalProps {
  team: Equipment
  onClose: () => void
  onUpdate: (id: number, team: UpdateEquipmentDto) => void
  isLoading: boolean
}

// Modal para editar una cuadrilla; primero carga sus integrantes actuales
export function UpdateTeamModal({
  team,
  onClose,
  onUpdate,
  isLoading,
}: UpdateTeamModalProps) {
  const { members, isLoading: isLoadingMembers, error } = useTeamMembers(team.id)

  if (isLoadingMembers) {
    return (
      <Modal
        isOpen
        onClose={onClose}
        title="Actualizar cuadrilla"
        description="Cargando los datos y los integrantes del equipo…"
        size="md"
        className="md:max-w-3xl"
        footer={
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
        }
      >
        <div
          className="flex flex-col gap-3 px-5 py-6 sm:px-7"
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-16 animate-pulse rounded-merlin border border-merlin-line
              bg-merlin-surface/60"
            />
          ))}
        </div>
      </Modal>
    )
  }

  if (error) {
    return (
      <Modal
        isOpen
        onClose={onClose}
        title="Actualizar cuadrilla"
        size="md"
        className="md:max-w-3xl"
        footer={
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        }
      >
        <p
          role="alert"
          className="px-5 py-10 text-center text-sm text-merlin-danger"
        >
          No se pudieron cargar los integrantes de la cuadrilla. Inténtalo de
          nuevo.
        </p>
      </Modal>
    )
  }

  return (
    <UpdateTeamFormModal
      team={team}
      initialTechnicians={members}
      onClose={onClose}
      onUpdate={onUpdate}
      isLoading={isLoading}
    />
  )
}

interface UpdateTeamFormModalProps extends UpdateTeamModalProps {
  initialTechnicians: User[]
}

// Formulario de edición ya hidratado con los integrantes actuales
function UpdateTeamFormModal({
  team,
  initialTechnicians,
  onClose,
  onUpdate,
  isLoading,
}: UpdateTeamFormModalProps) {
  const form = useTeamForm({
    initialValues: team,
    initialTechnicians,
    onSubmit: (values) =>
      onUpdate(team.id, {
        nameTeam: values.nameTeam,
        descriptionTeam: values.descriptionTeam,
        // El backend reemplaza la lista completa de integrantes
        technicianIds: values.technicianIds,
      }),
  })

  const handleClose = () => {
    form.reset()
    onClose()
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title="Actualizar cuadrilla"
      description="Modifica los datos de la cuadrilla y sus integrantes."
      size="md"
      className="md:max-w-3xl"
      footer={
        <TeamFooter
          canSubmit={form.canSubmit}
          isLoading={isLoading}
          onClose={handleClose}
          mode="update"
        />
      }
    >
      <TeamForm form={form} disabled={isLoading} />
    </Modal>
  )
}
