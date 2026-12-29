import { useMemo, useState } from "react"
import { Layers, UsersRound, Wifi } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { ErrorState } from "@/components/ui/ErrorState"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { Select } from "@/components/ui/Select"
import { useEquipmentsList } from "@/shared/hooks/useEquipment"
import { useAllInstallationsByEquipment } from "@/shared/hooks/installation/useInstallation"
import { useMetricsAdmin } from "@/shared/hooks/useMetric"
import { ExcelDownloadButton } from "@/shared/brand/Excel/ExcelDowloadButton"
import { MetricStat } from "@/components/common/metrics/MetricStat"
import { MetricsPanel } from "@/components/common/metrics/MetricsPanel"
import { RecentLists } from "@/components/common/metrics/RecentLists"
import { StatusRing } from "@/components/common/metrics/StatusRing"
import { TeamBarChart } from "@/components/common/metrics/TeamBarChart"
import { MONTHS, YEARS } from "@/shared/config/common"

export function AdminHome() {
  const [month, setMonth] = useState("")
  const [year, setYear] = useState("")
  const [teamId, setTeamId] = useState("")

  const {
    metricsAdmin,
    isPending: isLoading,
    error,
    refetch,
  } = useMetricsAdmin({
    month: month ? Number(month) : undefined,
    year: year ? Number(year) : undefined,
  })
  const { equipments } = useEquipmentsList({ page: 1, limit: 100 })

  // Instalaciones de la cuadrilla elegida para exportar a Excel
  const { installations: teamInstallations, loading: isLoadingTeamInstallations } =
    useAllInstallationsByEquipment(
      teamId ? Number(teamId) : undefined,
      Boolean(teamId),
    )

  // El backend agrupa por `teamId`; se cruza con la lista de cuadrillas para
  // mostrar el nombre de cada equipo
  const installationsByTeam = useMemo(() => {
    const counts = metricsAdmin?.totalInstallationsByTeam ?? []
    const names = new Map(equipments.map((team) => [team.id, team.nameTeam]))

    return counts
      .map((entry) => ({
        teamId: entry.teamId,
        nameTeam: names.get(entry.teamId) ?? `Cuadrilla ${entry.teamId}`,
        count: entry._count.teamId,
      }))
      .sort((a, b) => b.count - a.count)
  }, [metricsAdmin, equipments])

  const teamOptions = useMemo(
    () =>
      equipments.map((team) => ({
        value: String(team.id),
        label: team.nameTeam,
      })),
    [equipments],
  )

  // La exportación respeta el periodo elegido en el panel (mismo `createdAt`
  // que usan las métricas del backend)
  const exportInstallations = useMemo(() => {
    if (!month && !year) return teamInstallations

    return teamInstallations.filter((installation) => {
      const date = new Date(installation.createdAt)
      if (Number.isNaN(date.getTime())) return false
      if (month && date.getMonth() + 1 !== Number(month)) return false
      if (year && date.getFullYear() !== Number(year)) return false
      return true
    })
  }, [teamInstallations, month, year])

  const totalInstallations = metricsAdmin?.totalInstallations ?? 0
  const totalUsers = metricsAdmin?.totalUsers ?? 0
  const totalEquipments = metricsAdmin?.totalEquipments ?? 0
  const installed = metricsAdmin?.totalInstallationsInstalled ?? 0
  const inProgress = metricsAdmin?.totalInstallationsNotInstalled ?? 0

  const handleMonthChange = (value: string) => {
    setMonth(value)
  }

  const handleYearChange = (value: string) => {
    setYear(value)
  }

  const clearFilters = () => {
    setMonth("")
    setYear("")
  }

  const hasFilter = month !== "" || year !== ""

  // Un usuario puede tener más instalaciones que usuarios, o viceversa; el
  // avance se mide contra el mayor de ambos para que la barra siempre sea legible
  const maxTotal = Math.max(totalInstallations, totalUsers, 1)

  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <HeaderView
            title="Panel general"
            subtitle="Resumen de las instalaciones, los usuarios y el estado de la red"
          >
            <ToolbarView
              extra={
                <>
                  <div className="md:w-62">
                    <Select
                      aria-label="Filtrar por mes"
                      value={month}
                      onChange={(event) =>
                        handleMonthChange(event.target.value)
                      }
                      placeholder="Todos los meses"
                      options={MONTHS}
                      className="bg-merlin-surface"
                    />
                  </div>

                  <div className="md:w-62">
                    <Select
                      aria-label="Filtrar por año"
                      value={year}
                      onChange={(event) => handleYearChange(event.target.value)}
                      placeholder="Todos los años"
                      options={YEARS}
                      className="bg-merlin-surface"
                    />
                  </div>

                  <div className="md:w-62">
                    <Select
                      aria-label="Seleccionar cuadrilla para exportar a Excel"
                      value={teamId}
                      onChange={(event) => setTeamId(event.target.value)}
                      placeholder="Seleccionar cuadrilla"
                      options={teamOptions}
                      className="bg-merlin-surface"
                    />
                  </div>
                </>
              }
              actions={
                <>
                  <ExcelDownloadButton
                    data={exportInstallations}
                    isLoading={isLoadingTeamInstallations}
                  />

                  {hasFilter && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="h-12 shrink-0 cursor-pointer rounded-merlin border
                      border-merlin-line bg-merlin-surface px-4 text-sm font-medium
                      text-merlin-ink transition-colors duration-200 hover:border-merlin-accent
                      hover:text-merlin-accent focus-visible:outline-2 focus-visible:outline-offset-2
                      focus-visible:outline-merlin-accent"
                    >
                      Quitar filtro
                    </button>
                  )}
                </>
              }
            />
          </HeaderView>

          {isLoading && !metricsAdmin ? (
            <div className="flex flex-col gap-6" aria-busy="true">
              <div className="grid gap-4 xl:grid-cols-2 xl:gap-5">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className="h-44 animate-pulse rounded-merlin border border-merlin-line bg-merlin-surface/60"
                  />
                ))}
              </div>
              <div className="grid gap-6 2xl:grid-cols-2">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className="h-80 animate-pulse rounded-merlin border border-merlin-line bg-merlin-surface/60"
                  />
                ))}
              </div>
            </div>
          ) : error && !metricsAdmin ? (
            <ErrorState
              title="No pudimos cargar el panel"
              description={error}
              onRetry={() => void refetch()}
            />
          ) : (
            <>
              <section
                aria-label="Indicadores del periodo"
                className="grid gap-4 xl:grid-cols-2 xl:gap-5"
              >
                <MetricStat
                  label="Instalaciones"
                  value={totalInstallations}
                  icon={Wifi}
                  progress={(totalInstallations / maxTotal) * 100}
                  hint={`${installed} instaladas y ${inProgress} pendientes`}
                />

                <MetricStat
                  label="Usuarios"
                  value={totalUsers}
                  icon={UsersRound}
                  progress={(totalUsers / maxTotal) * 100}
                  hint={`${totalEquipments} cuadrillas activas`}
                />
              </section>

              <section className="grid gap-6 2xl:grid-cols-2">
                <MetricsPanel
                  title="Instalaciones por cuadrilla"
                  description="Reparto del trabajo de instalación entre los equipos"
                  action={
                    <span className="inline-flex items-center gap-1.5 rounded-pill border border-merlin-line bg-merlin-bg px-3 py-1 text-sm text-merlin-muted">
                      <Layers className="size-3.5" strokeWidth={1.75} />
                      {totalEquipments} cuadrillas
                    </span>
                  }
                >
                  <TeamBarChart data={installationsByTeam} />
                </MetricsPanel>

                <MetricsPanel
                  title="Estado de las instalaciones"
                  description="Proporción entre las ya instaladas y las pendientes"
                >
                  <StatusRing installed={installed} inProgress={inProgress} />
                </MetricsPanel>
              </section>

              <section aria-label="Actividad reciente">
                <RecentLists
                  installations={metricsAdmin?.newInstallationsThree ?? []}
                  users={metricsAdmin?.newUsersThree ?? []}
                />
              </section>
            </>
          )}
        </div>
      </main>
    </AdminLayout>
  )
}
