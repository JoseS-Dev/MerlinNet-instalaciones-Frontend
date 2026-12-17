import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Plus, UsersRound, Wifi } from "lucide-react"
import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { Select } from "@/components/ui/Select"
import { buttonVariants } from "@/shared/ui/buttonVariants"
import { MetricStat } from "@/components/common/metrics/MetricStat"
import { InstallationDetailsModal } from "@/components/common/installations/InstallationDetailsModal"
import { InstallationsSection } from "@/components/common/installations/InstallationsSection"
import { useMyEquipmentsList } from "@/shared/hooks/useEquipment"
import { useMetricsTechnical } from "@/shared/hooks/useMetric"
import { useInstallationList } from "@/shared/hooks/useInstallationList"
import { MONTHS, YEARS } from "@/shared/config/common"

const INSTALLATIONS_LIMIT = 3

export function TechnicalHome() {
  const navigate = useNavigate()

  // Cuadrillas a las que pertenece el técnico autenticado
  const [selectedTeamId, setSelectedTeamId] = useState("")

  const [month, setMonth] = useState("")
  const [year, setYear] = useState("")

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
  const activeTeamNumber = Number(activeTeamId) || 0
  const hasTeams = equipments.length > 0
  const activeTeam = equipments.find((team) => String(team.id) === activeTeamId)

  const list = useInstallationList({
    limit: INSTALLATIONS_LIMIT,
    equipmentId: activeTeamNumber || undefined,
    enabled: hasTeams,
  })

  // Métricas del equipo seleccionado (conteos del periodo elegido)
  const {
    metricsTechnical,
    error: metricsError,
    refetch: refetchMetrics,
  } = useMetricsTechnical(activeTeamNumber, {
    month: month ? Number(month) : undefined,
    year: year ? Number(year) : undefined,
  })

  const teamOptions = equipments.map((team) => ({
    value: String(team.id),
    label: team.nameTeam,
  }))

  const totalInstallations = metricsTechnical?.totalInstallationsByTeam ?? 0
  const peopleInTeam = metricsTechnical?.quantityOfPeopleInTeam ?? 0
  const teamName = activeTeam?.nameTeam ?? "su cuadrilla"

  // Reparto entre las instalaciones del equipo y sus integrantes
  const installationsPerPerson =
    peopleInTeam > 0
      ? Math.round((totalInstallations / peopleInTeam) * 10) / 10
      : 0

  return (
    <TechnicalLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <HeaderView
            title="Mi actividad"
            subtitle="Consulta el avance de tu cuadrilla y las instalaciones que tiene asignadas"
          >
            <ToolbarView
              extra={
                <>
                  <div className="md:w-62">
                    <Select
                      aria-label="Seleccionar cuadrilla"
                      value={activeTeamId}
                      onChange={(event) =>
                        setSelectedTeamId(event.target.value)
                      }
                      options={teamOptions}
                      placeholder="Selecciona una cuadrilla"
                      disabled={isTeamsLoading || !hasTeams}
                      className="bg-merlin-surface"
                    />
                  </div>

                  <div className="md:w-62">
                    <Select
                      aria-label="Filtrar por mes"
                      value={month}
                      onChange={(event) => setMonth(event.target.value)}
                      placeholder="Todos los meses"
                      options={MONTHS}
                      className="bg-merlin-surface"
                    />
                  </div>

                  <div className="md:w-62">
                    <Select
                      aria-label="Filtrar por año"
                      value={year}
                      onChange={(event) => setYear(event.target.value)}
                      placeholder="Todos los años"
                      options={YEARS}
                      className="bg-merlin-surface"
                    />
                  </div>
                </>
              }
              actions={
                <Link
                  to="/technical/instalaciones/nueva"
                  className={buttonVariants({ size: "lg" })}
                >
                  Nueva Instalación
                  <Plus className="size-4" strokeWidth={2} />
                </Link>
              }
            />
          </HeaderView>

          {isTeamsLoading ? (
            <div
              className="grid gap-4 sm:grid-cols-2 sm:gap-5"
              aria-busy="true"
            >
              {[0, 1].map((item) => (
                <div
                  key={item}
                  className="h-48 animate-pulse rounded-merlin border border-merlin-line bg-merlin-surface/60"
                />
              ))}
            </div>
          ) : teamsError ? (
            <ErrorState
              title="No pudimos cargar tus cuadrillas"
              description={teamsError}
              onRetry={() => void refetchTeams()}
            />
          ) : !hasTeams ? (
            <EmptyState
              icon={<UsersRound className="size-12" strokeWidth={1.5} />}
              title="Aún no perteneces a una cuadrilla"
              description="Cuando un administrador te asigne a una cuadrilla verás aquí el avance y sus instalaciones."
            />
          ) : metricsError && !metricsTechnical ? (
            <ErrorState
              title="No pudimos cargar los indicadores"
              description={metricsError}
              onRetry={() => void refetchMetrics()}
            />
          ) : (
            <section
              aria-label="Indicadores de la cuadrilla"
              className="grid gap-4 sm:grid-cols-2 sm:gap-5"
            >
              <MetricStat
                label="Instalaciones de la cuadrilla"
                value={totalInstallations}
                icon={Wifi}
                hint={
                  installationsPerPerson > 0
                    ? `${installationsPerPerson} por integrante en este periodo`
                    : "Sin instalaciones en el periodo elegido"
                }
              />

              <MetricStat
                label="Integrantes de la cuadrilla"
                value={peopleInTeam}
                icon={UsersRound}
                hint={teamName}
              />
            </section>
          )}

          {hasTeams && !isTeamsLoading && (
            <InstallationsSection
              title={`Instalaciones de ${teamName}`}
              subtitle={`${list.total} ${
                list.total === 1
                  ? "instalación registrada"
                  : "instalaciones registradas"
              }`}
              source={list}
              ariaLabel="Instalaciones de la cuadrilla"
              searchPlaceholder="Buscar por cliente, identificación o dirección…"
              searchLabel="Buscar instalaciones de la cuadrilla"
              onView={list.setViewingInstallation}
              onEdit={(installation) =>
                navigate(`/technical/instalaciones/editar/${installation.id}`)
              }
            />
          )}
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
