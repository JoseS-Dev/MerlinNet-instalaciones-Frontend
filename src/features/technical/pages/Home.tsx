import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Plus, Search, UsersRound, Wifi } from "lucide-react"
import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { EmptyState } from "@/components/ui/EmptyState"
import { Select } from "@/components/ui/Select"
import { MetricStat } from "@/features/admin/components/metrics/MetricStat"
import { InstallationDetailsModal } from "@/features/admin/components/installations/InstallationDetailsModal"
import { InstallationsGrid } from "@/features/admin/components/installations/InstallationsGrid"
import { useEquipment } from "@/features/admin/hooks/teams/equipments/useEquipment"
import { useMetric } from "@/features/admin/hooks/metrics/useMetric"
import { useInstallation } from "@/features/technical/hooks/installations/installation/useInstallation"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type { Installation } from "@/shared/types"

// Instalaciones por página: 3 columnas × 2 filas en escritorio
const INSTALLATIONS_LIMIT = 3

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

// Opciones del filtro por estado (el backend recibe true/false)
const STATUS_OPTIONS = [
  { value: "true", label: "Instaladas" },
  { value: "false", label: "Instalando" },
]

export function TechnicalHome() {
  const navigate = useNavigate()
  const { equipments, getMyEquipments } = useEquipment()
  const { metricsTechnical, getAllMetricsTechnical } = useMetric()
  const {
    installations,
    getAllInstallationsByEquipmentId,
    deleteInstallation,
    total,
    totalPages,
  } = useInstallation()

  // Cuadrillas a las que pertenece el técnico autenticado
  const [isTeamsLoading, setIsTeamsLoading] = useState(true)
  const [selectedTeamId, setSelectedTeamId] = useState("")

  const [month, setMonth] = useState("")
  const [year, setYear] = useState("")

  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)

  const [isListLoading, setIsListLoading] = useState(true)
  // Fuerza una recarga después de eliminar una instalación
  const [reloadKey, setReloadKey] = useState(0)
  // Instalación cuyos detalles se están mostrando
  const [viewingInstallation, setViewingInstallation] =
    useState<Installation | null>(null)

  // La primera cuadrilla disponible queda seleccionada por defecto
  const activeTeamId =
    selectedTeamId || (equipments[0] ? String(equipments[0].id) : "")
  const activeTeamNumber = Number(activeTeamId) || 0
  const hasTeams = equipments.length > 0
  const activeTeam = equipments.find((team) => String(team.id) === activeTeamId)

  useEffect(() => {
    void getMyEquipments({ page: 1, limit: 100 }).finally(() =>
      setIsTeamsLoading(false),
    )
  }, [getMyEquipments])

  // Métricas del equipo seleccionado (conteos del periodo elegido)
  useEffect(() => {
    if (!activeTeamNumber) return

    void getAllMetricsTechnical(activeTeamNumber, {
      month: month ? Number(month) : undefined,
      year: year ? Number(year) : undefined,
    })
  }, [getAllMetricsTechnical, activeTeamNumber, month, year])

  // Instalaciones del equipo, paginadas por el servidor
  useEffect(() => {
    if (!activeTeamNumber) return

    void getAllInstallationsByEquipmentId(activeTeamNumber, {
      page,
      limit: INSTALLATIONS_LIMIT,
      search: debouncedQuery.trim() || undefined,
      status: statusFilter === "" ? undefined : statusFilter === "true",
    }).finally(() => setIsListLoading(false))
  }, [
    getAllInstallationsByEquipmentId,
    activeTeamNumber,
    page,
    debouncedQuery,
    statusFilter,
    reloadKey,
  ])

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * INSTALLATIONS_LIMIT + 1
  const lastItem = Math.min(currentPage * INSTALLATIONS_LIMIT, total)
  const isFiltered = query.trim() !== "" || statusFilter !== ""

  const teamOptions = equipments.map((team) => ({
    value: String(team.id),
    label: team.nameTeam,
  }))

  const handleTeamChange = (value: string) => {
    setSelectedTeamId(value)
    setPage(1)
    setIsListLoading(true)
  }

  const handleMonthChange = (value: string) => {
    setMonth(value)
    setPage(1)
  }

  const handleYearChange = (value: string) => {
    setYear(value)
    setPage(1)
  }

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const handleStatusChange = (value: string) => {
    setStatusFilter(value)
    setPage(1)
  }

  const clearFilters = () => {
    setQuery("")
    setStatusFilter("")
    setPage(1)
  }

  const handleDelete = async (installation: Installation) => {
    const confirmation = await SweetAlert.confirm(
      "Eliminar instalación",
      `¿Estás seguro de que deseas eliminar la instalación de "${installation.nameClient}"? Esta acción no se puede deshacer.`,
    )

    if (!confirmation.isConfirmed) return

    const response = await deleteInstallation(installation.id)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo eliminar la instalación",
        "Inténtalo de nuevo en unos segundos.",
      )
      return
    }

    // Si era el único registro de la página, retrocedo para no quedar en una página vacía
    if (installations.length === 1 && page > 1) {
      setPage((current) => current - 1)
    } else {
      setReloadKey((current) => current + 1)
    }

    SweetAlert.success(
      "Instalación eliminada",
      "La instalación se eliminó correctamente.",
    )
  }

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
          <header className="flex flex-col gap-6 border-b border-merlin-line pb-4 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
            <div className="flex flex-col items-center gap-2 lg:items-start">
              <h1 className="text-center font-display text-2xl font-semibold text-merlin-ink md:text-3xl lg:text-left">
                Mi actividad
              </h1>
              <p className="text-center text-md text-merlin-muted lg:text-left">
                Consulta el avance de tu cuadrilla y las instalaciones que tiene
                asignadas
              </p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center xl:justify-end">
              <div className="md:w-62">
                <Select
                  aria-label="Seleccionar cuadrilla"
                  value={activeTeamId}
                  onChange={(event) => handleTeamChange(event.target.value)}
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
            </div>
          </header>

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
          ) : !hasTeams ? (
            <EmptyState
              icon={<UsersRound className="size-12" strokeWidth={1.5} />}
              title="Aún no perteneces a una cuadrilla"
              description="Cuando un administrador te asigne a una cuadrilla verás aquí el avance y sus instalaciones."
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
            <section aria-label="Instalaciones de la cuadrilla" className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 border-b border-merlin-line pb-4 xl:flex-row xl:items-end xl:justify-between xl:gap-8">
                <div className="flex flex-col gap-1">
                  <h2 className="font-display text-xl font-semibold text-merlin-ink">
                    Instalaciones de {teamName}
                  </h2>
                  <p className="text-md text-merlin-muted">
                    {total} {total === 1 ? "instalación registrada" : "instalaciones registradas"}
                  </p>
                </div>

                <div className="flex flex-col gap-3 md:flex-row md:items-center xl:justify-end">
                  <div className="relative md:w-72">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 size-4
                      -translate-y-1/2 text-merlin-faint"
                      strokeWidth={1.75}
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => handleQueryChange(event.target.value)}
                      placeholder="Buscar por cliente, identificación o dirección…"
                      aria-label="Buscar instalaciones de la cuadrilla"
                      maxLength={100}
                      className="h-12 w-full rounded-merlin border border-merlin-line bg-merlin-surface
                      pl-9 pr-3 text-base text-merlin-ink placeholder:text-merlin-faint
                      transition-colors duration-200 focus:border-merlin-accent focus:outline-none
                      focus:ring-2 focus:ring-merlin-accent/30"
                    />
                  </div>

                  <div className="md:w-48">
                    <Select
                      aria-label="Filtrar por estado"
                      value={statusFilter}
                      onChange={(event) => handleStatusChange(event.target.value)}
                      placeholder="Todos los estados"
                      options={STATUS_OPTIONS}
                      className="bg-merlin-surface"
                    />
                  </div>
                </div>
              </div>

              <InstallationsGrid
                installations={installations}
                loading={isListLoading}
                isFiltered={isFiltered}
                onClearFilters={clearFilters}
                onView={setViewingInstallation}
                onEdit={(installation) =>
                  navigate(`/technical/instalaciones/editar/${installation.id}`)
                }
                onDelete={handleDelete}
                pagination={{
                  currentPage,
                  totalPages: safeTotalPages,
                  onPageChange: setPage,
                  firstItem,
                  lastItem,
                  total,
                }}
              />
            </section>
          )}
        </div>

        {viewingInstallation && (
          <InstallationDetailsModal
            key={viewingInstallation.id}
            installation={viewingInstallation}
            onClose={() => setViewingInstallation(null)}
          />
        )}
      </main>
    </TechnicalLayout>
  )
}
