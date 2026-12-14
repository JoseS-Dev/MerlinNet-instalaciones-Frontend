import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, RotateCw, UsersRound } from "lucide-react"
import { NetworkCorner } from "@/components/ui/NetworkCorner"
import { ButtonScroll } from "@/components/ui/ButtonScroll"
import { RevealOnScroll } from "@/shared/ui/RevealOnScroll"
import { useEquipment } from "@/features/admin/hooks/teams/equipments/useEquipment"

const MAX_ITEMS_PER_PAGE = 6

export function Teams() {
  const { equipments, getAllEquipments, loading, error, total, totalPages } =
    useEquipment()
  const [page, setPage] = useState(1)
  // Fuerza una recarga tras un error
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    void getAllEquipments({
      page,
      limit: MAX_ITEMS_PER_PAGE,
    })
  }, [getAllEquipments, page, reloadKey])

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const isFirstPage = currentPage === 1
  const isLastPage = currentPage >= safeTotalPages
  // Solo la carga inicial muestra el esqueleto; al paginar se conserva la grilla
  const isInitialLoading = loading && equipments.length === 0

  // Si el backend devuelve menos páginas de las que había (equipos eliminados),
  // retrocedo para no quedar en una página vacía
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const goToPage = (next: number) =>
    setPage(Math.min(safeTotalPages, Math.max(1, next)))

  return (
    <RevealOnScroll>
      <section
        id="equipos"
        data-header-theme="light"
        className="relative isolate w-full min-h-[calc(100dvh)] flex flex-col items-center justify-center overflow-hidden bg-merlin-bg px-6 py-20
        sm:px-10 sm:py-24 lg:px-12 lg:py-28"
      >
        <NetworkCorner corner="bottom-left" />
        <NetworkCorner corner="top-right" />

        <div className="relative z-10 mx-auto w-full max-w-400">
          <div className="flex flex-col gap-8 border-b border-merlin-line pb-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="mt-4 text-balance font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.08] tracking-title text-merlin-ink">
                Cada especialidad, con su propia cuadrilla.
              </h2>

              <p className="mt-4 max-w-xl text-pretty text-justify text-base leading-relaxed text-merlin-muted sm:text-lg">
                Merlin Net reúne a los equipos que instalan, mantienen y cierran
                cada obra. Asigna el trabajo a la cuadrilla correcta y sigue su
                avance desde el mismo panel.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="font-mono text-sm text-merlin-faint"
              >
                {String(currentPage).padStart(2, "0")} /{" "}
                {String(safeTotalPages).padStart(2, "0")}
              </span>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={isFirstPage || loading}
                  aria-label="Ver equipos anteriores"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-merlin-line
                  bg-merlin-surface text-merlin-ink transition-colors hover:border-merlin-accent hover:text-merlin-accent
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-accent
                  focus-visible:ring-offset-2 focus-visible:ring-offset-merlin-bg
                  disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft
                    className="size-5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={isLastPage || loading}
                  aria-label="Ver más equipos"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-merlin-line
                  bg-merlin-surface text-merlin-ink transition-colors hover:border-merlin-accent hover:text-merlin-accent
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-accent
                  focus-visible:ring-offset-2 focus-visible:ring-offset-merlin-bg
                  disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight
                    className="size-5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>

          <div
            role="region"
            aria-roledescription="carrusel"
            aria-label="Equipos de Merlin Net"
            aria-busy={loading}
            className="mt-10"
          >
            {isInitialLoading ? (
              // Esqueleto con la misma retícula de las tarjetas
              <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {Array.from({ length: MAX_ITEMS_PER_PAGE }, (_, index) => (
                  <li key={`skeleton-${index}`}>
                    <div className="h-full animate-pulse rounded-[26px] border border-merlin-line bg-merlin-surface p-8 sm:p-7">
                      <div className="size-12 rounded-2xl bg-merlin-line/60" />
                      <div className="mt-6 h-3 w-24 rounded-full bg-merlin-line/60" />
                      <div className="mt-3 h-6 w-3/4 rounded-full bg-merlin-line/60" />
                      <div className="mt-3 h-3 w-full rounded-full bg-merlin-line/40" />
                      <div className="mt-2 h-3 w-5/6 rounded-full bg-merlin-line/40" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : error ? (
              <div className="flex flex-col items-center gap-4 rounded-[26px] border border-merlin-line bg-merlin-surface px-6 py-16 text-center">
                <p className="text-base text-merlin-muted">
                  No pudimos cargar los equipos en este momento.
                </p>
                <button
                  type="button"
                  onClick={() => setReloadKey((current) => current + 1)}
                  disabled={loading}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-merlin-line
                  bg-merlin-bg px-5 py-2.5 text-sm font-semibold text-merlin-ink transition-colors
                  hover:border-merlin-accent hover:text-merlin-accent focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-merlin-accent focus-visible:ring-offset-2
                  focus-visible:ring-offset-merlin-bg disabled:pointer-events-none disabled:opacity-35"
                >
                  <RotateCw
                    className="size-4"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  Reintentar
                </button>
              </div>
            ) : equipments.length === 0 ? (
              <p className="rounded-[26px] border border-merlin-line bg-merlin-surface px-6 py-16 text-center text-base text-merlin-muted">
                Todavía no hay cuadrillas publicadas.
              </p>
            ) : (
              <>
                <ul
                  key={`${currentPage}`}
                  className={`grid grid-cols-1 gap-6 transition-opacity duration-300 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 ${
                    loading ? "opacity-60" : "opacity-100"
                  }`}
                >
                  {equipments.map((team, index) => (
                    <li
                      key={team.id}
                      className="animate-carousel-in motion-reduce:animate-none"
                      style={{ animationDelay: `${index * 45}ms` }}
                    >
                      <article
                        className="group relative flex h-full flex-col overflow-hidden rounded-[26px]
                        border border-merlin-line bg-merlin-surface p-8 transition-[border-color,box-shadow,transform]
                        duration-300 hover:-translate-y-0.5 hover:border-merlin-accent/40 hover:shadow-merlin sm:p-7"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <span className="inline-flex size-12 items-center justify-center rounded-2xl
                            bg-merlin-accent-soft text-merlin-accent transition-colors duration-300
                            group-hover:bg-merlin-accent group-hover:text-merlin-surface"
                          >
                            <UsersRound
                              className="size-6"
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          </span>

                          <span className="font-mono text-xs text-merlin-faint/50">
                            {String(
                              (currentPage - 1) * MAX_ITEMS_PER_PAGE + index + 1,
                            ).padStart(2, "0")}
                          </span>
                        </div>

                        <p className="mt-6 font-mono text-[11px] font-medium uppercase tracking-eyebrow text-merlin-accent">
                          Cuadrilla
                        </p>

                        <h3
                          className="mt-1.5 font-display text-card-title font-semibold tracking-display text-merlin-ink"
                          title={team.nameTeam}
                        >
                          {team.nameTeam}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-merlin-muted">
                          {team.descriptionTeam?.trim() || "Sin descripción"}
                        </p>
                      </article>
                    </li>
                  ))}
                </ul>

                <p className="sr-only" aria-live="polite">
                  Página {currentPage} de {safeTotalPages}. {total} equipos en
                  total.
                </p>
              </>
            )}
          </div>
        </div>
        <ButtonScroll targetName="contacto" />
      </section>
    </RevealOnScroll>
  )
}
