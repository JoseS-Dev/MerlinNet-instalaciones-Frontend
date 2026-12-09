import { useEffect, useState } from "react"
import { Plus, Search } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { TeamsGrid } from "../components/teams/TeamsGrid"
import { useEquipment } from "../hooks/teams/equipments/useEquipment"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"

// Cuadrillas por página: 3 columnas × 2 filas en escritorio
const TEAMS_LIMIT = 6

export function AdminTeam() {
  const { equipments, getAllEquipments, total, totalPages } = useEquipment()

  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)

  // Solo la carga inicial muestra el esqueleto; al paginar se conserva la grilla
  const [isListLoading, setIsListLoading] = useState(true)

  useEffect(() => {
    void getAllEquipments({
      page,
      limit: TEAMS_LIMIT,
      search: debouncedQuery.trim() || undefined,
    }).finally(() => setIsListLoading(false))
  }, [getAllEquipments, page, debouncedQuery])

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * TEAMS_LIMIT + 1
  const lastItem = Math.min(currentPage * TEAMS_LIMIT, total)
  const isFiltered = query.trim() !== ""

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const clearFilters = () => {
    setQuery("")
    setPage(1)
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
                Gestión de Cuadrillas
              </h2>
              <p className="text-center text-md text-merlin-muted lg:text-left">
                Administra los equipos o cuadrillas que se puede asignar a las
                instalaciones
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
                  placeholder="Buscar equipos o cuadrillas…"
                  aria-label="Buscar equipos o cuadrillas"
                  maxLength={100}
                  className="h-12 w-full rounded-merlin border border-merlin-line bg-merlin-surface
                  pl-9 pr-3 text-base text-merlin-ink placeholder:text-merlin-faint
                  transition-colors duration-200 focus:border-merlin-accent focus:outline-none
                  focus:ring-2 focus:ring-merlin-accent/30"
                />
              </div>

              <button
                type="button"
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2
                rounded-merlin bg-merlin-accent-2 px-5 font-semibold text-merlin-ink
                transition-colors duration-200 hover:bg-merlin-accent hover:text-merlin-surface
                focus-visible:outline-2 focus-visible:outline-offset-4
                focus-visible:outline-merlin-gold-bright"
              >
                Agregar Cuadrilla
                <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
              </button>
            </div>
          </article>

          <section aria-label="Listado de cuadrillas" aria-busy={isListLoading}>
            <TeamsGrid
              teams={equipments}
              loading={isListLoading}
              isFiltered={isFiltered}
              onClearFilters={clearFilters}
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
      </main>
    </AdminLayout>
  )
}
