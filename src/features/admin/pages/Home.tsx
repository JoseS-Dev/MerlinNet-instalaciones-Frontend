import { useEffect, useMemo, useState } from "react"
import { Layers, UsersRound, Wifi } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { Select } from "@/components/ui/Select"
import { useEquipment } from "@/features/admin/hooks/teams/equipments/useEquipment"
import { useMetric } from "@/features/admin/hooks/metrics/useMetric"
import { MetricStat } from "@/features/admin/components/metrics/MetricStat"
import { MetricsPanel } from "@/features/admin/components/metrics/MetricsPanel"
import { RecentLists } from "@/features/admin/components/metrics/RecentLists"
import { StatusRing } from "@/features/admin/components/metrics/StatusRing"
import { TeamBarChart } from "@/features/admin/components/metrics/TeamBarChart"

const MONTHS = [
  { value: "1", label: "Enero" },
  { value: "2", label: "Febrero" },
  { value: "3", label: "Marzo" },
  { value: "4", label: "Abril" },
  { value: "5", label: "Mayo" },
  { value: "6", label: "Junio" },
  { value: "7", label: "Julio" },
  { value: "8", label: "Agosto" },
  { value: "9", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
]

const CURRENT_YEAR = new Date().getFullYear()
// Ventana de 5 años: el actual y los cuatro anteriores
const YEARS = Array.from({ length: 5 }, (_, index) => ({
  value: String(CURRENT_YEAR - index),
  label: String(CURRENT_YEAR - index),
}))

export function AdminHome() {
  const { metricsAdmin, getAllMetricsAdmin } = useMetric()
  const { equipments, getAllEquipments } = useEquipment()

  const [month, setMonth] = useState("")
  const [year, setYear] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    void getAllEquipments({ page: 1, limit: 100 })
  }, [getAllEquipments])

  useEffect(() => {
    void getAllMetricsAdmin({
      month: month ? Number(month) : undefined,
      year: year ? Number(year) : undefined,
    }).finally(() => setIsLoading(false))
  }, [getAllMetricsAdmin, month, year])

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

  const totalInstallations = metricsAdmin?.totalInstallations ?? 0
  const totalUsers = metricsAdmin?.totalUsers ?? 0
  const totalEquipments = metricsAdmin?.totalEquipments ?? 0
  const installed = metricsAdmin?.totalInstallationsInstalled ?? 0
  const inProgress = metricsAdmin?.totalInstallationsNotInstalled ?? 0

  const handleMonthChange = (value: string) => {
    setMonth(value)
    setIsLoading(true)
  }

  const handleYearChange = (value: string) => {
    setYear(value)
    setIsLoading(true)
  }

  const clearFilters = () => {
    setMonth("")
    setYear("")
    setIsLoading(true)
  }

  const hasFilter = month !== "" || year !== ""

  // Un usuario puede tener más instalaciones que usuarios, o viceversa; el
  // avance se mide contra el mayor de ambos para que la barra siempre sea legible
  const maxTotal = Math.max(totalInstallations, totalUsers, 1)

  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <header className="flex flex-col gap-6 border-b border-merlin-line pb-4 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
            <div className="flex flex-col items-center gap-2 lg:items-start">
              <h1 className="text-center font-display text-2xl font-semibold text-merlin-ink md:text-3xl lg:text-left">
                Panel general
              </h1>
              <p className="text-center text-md text-merlin-muted lg:text-left">
                Resumen de las instalaciones, los usuarios y el estado de la red
              </p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center xl:justify-end">
              <div className="md:w-62">
                <Select
                  aria-label="Filtrar por mes"
                  value={month}
                  onChange={(event) => handleMonthChange(event.target.value)}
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

              {hasFilter && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-12 shrink-0 cursor-pointer rounded-merlin border
                  border-merlin-line bg-merlin-surface px-4 text-md font-medium
                  text-merlin-ink transition-colors duration-200 hover:border-merlin-accent
                  hover:text-merlin-accent focus-visible:outline-2 focus-visible:outline-offset-2
                  focus-visible:outline-merlin-accent"
                >
                  Quitar filtro
                </button>
              )}
            </div>
          </header>

          {isLoading && !metricsAdmin ? (
            <div className="flex flex-col gap-6" aria-busy="true">
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className="h-44 animate-pulse rounded-merlin border border-merlin-line bg-merlin-surface/60"
                  />
                ))}
              </div>
              <div className="grid gap-6 xl:grid-cols-2">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className="h-80 animate-pulse rounded-merlin border border-merlin-line bg-merlin-surface/60"
                  />
                ))}
              </div>
            </div>
          ) : (
            <>
              <section
                aria-label="Indicadores del periodo"
                className="grid gap-4 sm:grid-cols-2 sm:gap-5"
              >
                <MetricStat
                  label="Instalaciones"
                  value={totalInstallations}
                  icon={Wifi}
                  progress={(totalInstallations / maxTotal) * 100}
                  hint={`${installed} instaladas y ${inProgress} en proceso`}
                />

                <MetricStat
                  label="Usuarios"
                  value={totalUsers}
                  icon={UsersRound}
                  progress={(totalUsers / maxTotal) * 100}
                  hint={`${totalEquipments} cuadrillas activas`}
                />
              </section>

              <section className="grid gap-6 xl:grid-cols-2">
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
                  description="Proporción entre las ya instaladas y las que siguen en proceso"
                >
                  <StatusRing installed={installed} inProgress={inProgress} />
                </MetricsPanel>
              </section>

              <section aria-label="Actividad reciente">
                <RecentLists
                  installations={metricsAdmin?.newInstallationThree ?? []}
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
