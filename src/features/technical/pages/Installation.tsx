import { useEffect, useState } from "react"
import { Plus, Search } from "lucide-react"
import { Link } from "react-router-dom"
import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { Select } from "@/components/ui/Select"
import { InstallationDetailsModal } from "@/features/admin/components/installations/InstallationDetailsModal"
import { InstallationsGrid } from "@/features/admin/components/installations/InstallationsGrid"
import { useInstallation } from "@/features/technical/hooks/installations/installation/useInstallation"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type { Installation } from "@/shared/types"

// Instalaciones por página: 3 columnas × 2 filas en escritorio
const INSTALLATIONS_LIMIT = 6

// Opciones del filtro por estado (el backend recibe true/false)
const STATUS_OPTIONS = [
  { value: "true", label: "Instaladas" },
  { value: "false", label: "Instalando" },
]

export function TechnicalInstallation() {
  const { installations, getAllInstallations, getInstallationById, total, totalPages } =
    useInstallation()

  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)

  // Solo la carga inicial muestra el esqueleto; al paginar se conserva la grilla
  const [isListLoading, setIsListLoading] = useState(true)
  // Instalación cuyos detalles se están mostrando
  const [viewingInstallation, setViewingInstallation] =
    useState<Installation | null>(null)
  // Evita abrir varias consultas de detalle a la vez
  const [isViewing, setIsViewing] = useState(false)

  useEffect(() => {
    void getAllInstallations({
      page,
      limit: INSTALLATIONS_LIMIT,
      search: debouncedQuery.trim() || undefined,
      status: statusFilter === "" ? undefined : statusFilter === "true",
    }).finally(() => setIsListLoading(false))
  }, [getAllInstallations, page, debouncedQuery, statusFilter])

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem =
    total === 0 ? 0 : (currentPage - 1) * INSTALLATIONS_LIMIT + 1
  const lastItem = Math.min(currentPage * INSTALLATIONS_LIMIT, total)
  const isFiltered = query.trim() !== "" || statusFilter !== ""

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

  /**
   * Antes de abrir los detalles se consulta la instalación en el backend, que
   * valida que pertenezca a una de las cuadrillas del técnico. Así la vista no
   * muestra información de instalaciones ajenas aunque el listado quede viejo.
   */
  const handleView = async (installation: Installation) => {
    if (isViewing) return

    setIsViewing(true)
    const response = await getInstallationById(installation.id)
    setIsViewing(false)

    if (!response.success || !response.data) {
      await SweetAlert.error(
        "No puedes ver esta instalación",
        "La instalación no pertenece a las cuadrillas a las que estás asignado.",
      )
      return
    }

    setViewingInstallation(response.data)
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
                Todas las Instalaciones
              </h2>
              <p className="text-center text-md text-merlin-muted lg:text-left">
                Visualice las instalaciones asignadas a sus cuadrillas y acceda a
                la información detallada de cada proyecto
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
                  aria-label="Buscar instalaciones"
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
            aria-label="Listado de instalaciones"
            aria-busy={isListLoading}
          >
            <InstallationsGrid
              installations={installations}
              loading={isListLoading}
              isFiltered={isFiltered}
              onClearFilters={clearFilters}
              onView={handleView}
              canManage={false}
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
