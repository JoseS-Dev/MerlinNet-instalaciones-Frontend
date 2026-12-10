import { CalendarDays, UsersRound } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { useTeamMembers } from "@/features/admin/hooks/teams/equipments/useTeamMembers"
import { formatFullDate } from "@/shared/lib/function"
import type { Equipment } from "@/shared/types"

interface TeamDetailsModalProps {
  team: Equipment
  onClose: () => void
}

// Iniciales del avatar a partir del nombre y el apellido
function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?"
}

// Modal de solo lectura con los integrantes de una cuadrilla
export function TeamDetailsModal({ team, onClose }: TeamDetailsModalProps) {
  const { relations, isLoading, error } = useTeamMembers(team.id)

  const memberCount = relations.length
  const memberText =
    memberCount === 1 ? "1 integrante" : `${memberCount} integrantes`

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={team.nameTeam}
      description={team.descriptionTeam?.trim() || "Cuadrilla sin descripción"}
      size="md"
      footer={
        <>
          <p className="text-sm leading-relaxed text-merlin-faint">
            {isLoading ? "Cargando integrantes…" : memberText}
          </p>

          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 px-5 py-6 sm:px-7">
        <h3 className="font-display text-base font-semibold text-merlin-ink">
          Integrantes de la cuadrilla
        </h3>

        {isLoading ? (
          <div className="flex flex-col gap-3" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-merlin border border-merlin-line
                bg-merlin-surface/60"
              />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="py-6 text-center text-sm text-merlin-danger">
            No se pudieron cargar los integrantes. Inténtalo de nuevo.
          </p>
        ) : relations.length === 0 ? (
          <div
            className="flex flex-col items-center gap-2 rounded-merlin border border-dashed
            border-merlin-line bg-merlin-surface px-4 py-8 text-center"
          >
            <UsersRound
              aria-hidden="true"
              className="size-10 text-merlin-faint"
              strokeWidth={1.5}
            />

            <p className="text-sm font-medium text-merlin-ink">
              Esta cuadrilla aún no tiene integrantes
            </p>

            <p className="text-xs text-merlin-faint">
              Edita la cuadrilla para agregar técnicos.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {relations.map((relation) => {
              const { user } = relation
              const fullName = `${user.firstName} ${user.lastName}`.trim()

              return (
                <li
                  key={relation.id}
                  className="flex items-center gap-3 rounded-merlin border border-merlin-line
                  bg-merlin-bg p-3"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center rounded-full
                    bg-merlin-accent-soft font-display text-xs font-semibold text-merlin-accent"
                  >
                    {getInitials(user.firstName, user.lastName)}
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="truncate text-md font-medium text-merlin-ink">
                      {fullName}
                    </p>

                    <p
                      className="truncate text-sm text-merlin-faint"
                      title={user.email}
                    >
                      {user.email}
                    </p>

                    <p className="mt-1 inline-flex items-center gap-1 text-sm text-merlin-faint">
                      <CalendarDays
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                        strokeWidth={1.75}
                      />
                      Se unió el {formatFullDate(relation.createdAt)}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Modal>
  )
}
