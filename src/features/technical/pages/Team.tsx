import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Plus, UsersRound } from "lucide-react"
import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { Select } from "@/components/ui/Select"
import { InstallationDetailsModal } from "@/components/common/installations/InstallationDetailsModal"
import { InstallationsSection } from "@/components/common/installations/InstallationsSection"
import { useMyEquipmentsList } from "@/shared/hooks/useEquipment"
import { useInstallationList } from "@/shared/hooks/useInstallationList"

export function TechnicalTeam() {
  const navigate = useNavigate()
  // Cuadrillas a las que pertenece el técnico autenticado
  const [selectedTeamId, setSelectedTeamId] = useState("")
  const {
    equipments,
    isPending: isTeamsLoading,
    error: teamsError,
    refetch: refetchTeams,
  } = useMyEquipmentsList({
    page: 1,
    limit: 100,
  })

  // La primera cuadrilla disponible queda seleccionada por defecto
  const activeTeamId =
    selectedTeamId || (equipments[0] ? String(equipments[0].id) : "")
  const hasTeams = equipments.length > 0

  const list = useInstallationList({
    equipmentId: activeTeamId ? Number(activeTeamId) : undefined,
    enabled: hasTeams,
  })

  const teamOptions = equipments.map((team) => ({
    value: String(team.id),
    label: team.nameTeam,
  }))

  return (
    <TechnicalLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <InstallationsSection
            title="Instalaciones de su Cuadrilla"
            subtitle="Visualice y administre las instalaciones asignadas a su equipo o cuadrilla, manteniendo un control eficiente de los proyectos en curso"
            source={list}
            ariaLabel="Listado de instalaciones de la cuadrilla"
            searchPlaceholder="Buscar por cliente, identificación o dirección…"
            searchLabel="Buscar instalaciones de la cuadrilla"
            disabled={!hasTeams}
            loading={isTeamsLoading || list.isListLoading}
            emptyContent={
              teamsError ? (
                <ErrorState
                  title="No pudimos cargar tus cuadrillas"
                  description={teamsError}
                  onRetry={() => void refetchTeams()}
                />
              ) : !hasTeams ? (
                <EmptyState
                  icon={<UsersRound className="size-12" strokeWidth={1.5} />}
                  title="Aún no perteneces a una cuadrilla"
                  description="Cuando un administrador te asigne a una cuadrilla podrás consultar y gestionar sus instalaciones."
                />
              ) : undefined
            }
            headerExtra={
              <div className="md:w-56">
                <Select
                  aria-label="Seleccionar cuadrilla"
                  value={activeTeamId}
                  onChange={(event) => setSelectedTeamId(event.target.value)}
                  options={teamOptions}
                  placeholder="Selecciona una cuadrilla"
                  disabled={isTeamsLoading || !hasTeams}
                  className="bg-merlin-surface"
                />
              </div>
            }
            actions={
              <Link
                to="/technical/instalaciones/nueva"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2
                rounded-merlin bg-merlin-accent-2 px-5 font-semibold text-merlin-ink
                transition-colors duration-200 cursor-pointer hover:bg-merlin-accent
                hover:text-merlin-surface focus-visible:outline-2
                focus-visible:outline-offset-4 focus-visible:outline-merlin-gold-bright"
              >
                Nueva Instalación
                <Plus className="size-4" strokeWidth={2} />
              </Link>
            }
            onView={list.setViewingInstallation}
            onEdit={(installation) =>
              navigate(`/technical/instalaciones/editar/${installation.id}`)
            }
          />
        </div>

        {list.viewingInstallation && (
          <InstallationDetailsModal
            key={list.viewingInstallation.id}
            installation={list.viewingInstallation}
            onClose={() => list.setViewingInstallation(null)}
          />
        )}
      </main>
    </TechnicalLayout>
  )
}
