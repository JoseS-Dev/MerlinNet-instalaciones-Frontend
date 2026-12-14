import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Plus, Search, UsersRound } from "lucide-react"
import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { EmptyState } from "@/components/ui/EmptyState"
import { Select } from "@/components/ui/Select"
import { InstallationDetailsModal } from "@/features/admin/components/installations/InstallationDetailsModal"
import { InstallationsGrid } from "@/features/admin/components/installations/InstallationsGrid"
import { useEquipment } from "@/features/admin/hooks/teams/equipments/useEquipment"
import { useInstallation } from "@/features/technical/hooks/installations/installation/useInstallation"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type { Installation } from "@/shared/types"
import { STATUS_OPTIONS } from "@/shared/config/common"

// Instalaciones por página: 3 columnas × 2 filas en escritorio
const INSTALLATIONS_LIMIT = 6

export function TechnicalTeam() {
  const navigate = useNavigate()
  const { equipments, getMyEquipments } = useEquipment()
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

  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)

  // Solo la carga inicial muestra el esqueleto; al paginar se conserva la grilla
  const [isListLoading, setIsListLoading] = useState(true)
  // Fuerza una recarga después de eliminar una instalación
  const [reloadKey, setReloadKey] = useState(0)
  // Instalación cuyos detalles se están mostrando
  const [viewingInstallation, setViewingInstallation] =
    useState<Installation | null>(null)

  // La primera cuadrilla disponible queda seleccionada por defecto
  const activeTeamId =
    selectedTeamId || (equipments[0] ? String(equipments[0].id) : "")
  const hasTeams = equipments.length > 0

  useEffect(() => {
    void getMyEquipments({ page: 1, limit: 100 }).finally(() =>
      setIsTeamsLoading(false),
    )
  }, [getMyEquipments])

  useEffect(() => {
    if (!activeTeamId) return

    void getAllInstallationsByEquipmentId(Number(activeTeamId), {
      page,
      limit: INSTALLATIONS_LIMIT,
      search: debouncedQuery.trim() || undefined,
      status: statusFilter === "" ? undefined : statusFilter === "true",
    }).finally(() => setIsListLoading(false))
  }, [
    getAllInstallationsByEquipmentId,
    activeTeamId,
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

  // Misma confirmación y recarga que el listado del administrador. El backend
  // valida que la instalación pertenezca a una cuadrilla del técnico.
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

  return (
    <TechnicalLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div
          className="mx-auto flex w-full flex-col gap-8 px-4 py-6
          md:px-8 md:py-8"
        >
          <article
            className="flex flex-col gap-6 border-b border-merlin-line pb-4
            xl:flex-row xl:items-end xl:justify-between xl:gap-10"
          >
            <div className="flex flex-col items-center gap-2 lg:items-start">
              <h2
                className="text-center font-display text-2xl font-semibold text-merlin-ink
                md:text-3xl lg:text-left"
              >
                Instalaciones de su Cuadrilla
              </h2>
              <p className="text-center text-md text-merlin-muted lg:text-left">
                Visualice y administre las instalaciones asignadas a su equipo o
                cuadrilla, manteniendo un control eficiente de los proyectos en
                curso
              </p>
            </div>

            <div
              className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center
              xl:justify-end"
            >
              <div className="md:w-56">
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
                  disabled={!hasTeams}
                  className="h-12 w-full rounded-merlin border border-merlin-line bg-merlin-surface
                  pl-9 pr-3 text-base text-merlin-ink placeholder:text-merlin-faint
                  transition-colors duration-200 focus:border-merlin-accent focus:outline-none
                  focus:ring-2 focus:ring-merlin-accent/30 disabled:cursor-not-allowed
                  disabled:bg-merlin-surface-alt"
                />
              </div>

              <div className="md:w-48">
                <Select
                  aria-label="Filtrar por estado"
                  value={statusFilter}
                  onChange={(event) => handleStatusChange(event.target.value)}
                  placeholder="Todos los estados"
                  options={STATUS_OPTIONS}
                  disabled={!hasTeams}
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
          </article>

          <section
            aria-label="Listado de instalaciones de la cuadrilla"
            aria-busy={isTeamsLoading || isListLoading}
          >
            {isTeamsLoading ? (
              <div
                className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
                aria-hidden="true"
              >
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className="h-56 animate-pulse rounded-merlin border border-merlin-line
                    bg-merlin-surface/60"
                  />
                ))}
              </div>
            ) : !hasTeams ? (
              <EmptyState
                icon={<UsersRound className="size-12" strokeWidth={1.5} />}
                title="Aún no perteneces a una cuadrilla"
                description="Cuando un administrador te asigne a una cuadrilla podrás consultar y gestionar sus instalaciones."
              />
            ) : (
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
            )}
          </section>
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
