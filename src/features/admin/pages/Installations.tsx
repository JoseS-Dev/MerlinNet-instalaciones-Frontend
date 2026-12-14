import { useEffect, useState } from "react"
import { Plus, Search } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { Select } from "@/components/ui/Select"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { useInstallation } from "@/features/technical/hooks/installations/installation/useInstallation"
import { InstallationDetailsModal } from "../../../components/common/installations/InstallationDetailsModal"
import { InstallationsGrid } from "../../../components/common/installations/InstallationsGrid"
import type { Installation } from "@/shared/types"

// Instalaciones por página: 3 columnas × 2 filas en escritorio
const INSTALLATIONS_LIMIT = 6

// Opciones del filtro por estado (el backend recibe true/false)
const STATUS_OPTIONS = [
  { value: "true", label: "Instaladas" },
  { value: "false", label: "Instalando" },
]

export function AdminInstallations() {
  const navigate = useNavigate()
  const { installations, getAllInstallations, deleteInstallation, total, totalPages } =
    useInstallation()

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

  useEffect(() => {
    void getAllInstallations({
      page,
      limit: INSTALLATIONS_LIMIT,
      search: debouncedQuery.trim() || undefined,
      status: statusFilter === "" ? undefined : statusFilter === "true",
    }).finally(() => setIsListLoading(false))
  }, [
    getAllInstallations,
    page,
    debouncedQuery,
    statusFilter,
    reloadKey,
  ])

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
    <AdminLayout>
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
              <p className="text-center text-sm text-merlin-muted lg:text-left">
                Visualice todas las instalaciones registradas en el sistema,
                administre su estado y acceda a la información detallada de cada
                proyecto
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
                  placeholder="Buscar por cliente, dirección o cuadrilla…"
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
                to="/admin/instalaciones/nueva"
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
              onView={setViewingInstallation}
              onEdit={(installation) =>
                navigate(`/admin/instalaciones/editar/${installation.id}`)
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
        </div>

        {viewingInstallation && (
          <InstallationDetailsModal
            key={viewingInstallation.id}
            installation={viewingInstallation}
            onClose={() => setViewingInstallation(null)}
          />
        )}
      </main>
    </AdminLayout>
  )
}
