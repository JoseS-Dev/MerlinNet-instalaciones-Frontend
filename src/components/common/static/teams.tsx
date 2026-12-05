import { teams } from "@/shared/config/marketing"
import { useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { NetworkCorner } from "@/components/ui/NetworkCorner"
import { getItemsPerPage } from "@/shared/lib/function"
import { ButtonScroll } from "@/components/ui/ButtonScroll"

const MAX_ITEMS_PER_PAGE = 6

export function Teams() {
  const [itemsPerPage, setItemsPerPage] = useState(() =>
    getItemsPerPage(window.innerWidth, MAX_ITEMS_PER_PAGE),
  )
  const [page, setPage] = useState(0)

  useEffect(() => {
    function handleResize() {
      setItemsPerPage(getItemsPerPage(window.innerWidth, MAX_ITEMS_PER_PAGE))
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const pageCount = Math.max(1, Math.ceil(teams.length / itemsPerPage))
  const currentPage = Math.min(page, pageCount - 1)

  const visibleTeams = useMemo(
    () =>
      teams.slice(
        currentPage * itemsPerPage,
        currentPage * itemsPerPage + itemsPerPage,
      ),
    [currentPage, itemsPerPage],
  )

  const isFirstPage = currentPage === 0
  const isLastPage = currentPage >= pageCount - 1

  return (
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
              {String(currentPage + 1).padStart(2, "0")} /{" "}
              {String(pageCount).padStart(2, "0")}
            </span>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setPage(Math.max(0, currentPage - 1))}
                disabled={isFirstPage}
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
                onClick={() =>
                  setPage(Math.min(pageCount - 1, currentPage + 1))
                }
                disabled={isLastPage}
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
          className="mt-10"
        >
          <ul
            key={`${currentPage}-${itemsPerPage}`}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
          >
            {visibleTeams.map((team, index) => {
              const Icon = team.icon

              return (
                <li
                  key={team.name}
                  className="animate-carousel-in motion-reduce:animate-none"
                  style={{ animationDelay: `${index * 45}ms` }}
                >
                  <article
                    className="group relative flex h-full flex-col overflow-hidden rounded-[26px]
                    border border-merlin-line bg-merlin-surface p-8 transition-[border-color,box-shadow,transform]
                    duration-300 hover:-translate-y-0.5 hover:border-merlin-accent/40 hover:shadow-merlin sm:p-7"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className="inline-flex size-12 items-center justify-center rounded-2xl
                        bg-merlin-accent-soft text-merlin-accent transition-colors duration-300
                        group-hover:bg-merlin-accent group-hover:text-merlin-surface"
                      >
                        <Icon
                          className="size-6"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </span>

                      <span className="font-mono text-xs text-merlin-faint/50">
                        {String(
                          currentPage * itemsPerPage + index + 1,
                        ).padStart(2, "0")}
                      </span>
                    </div>

                    <p className="mt-6 font-mono text-[11px] font-medium uppercase tracking-eyebrow text-merlin-accent">
                      {team.title}
                    </p>

                    <h3 className="mt-1.5 font-display text-card-title font-semibold tracking-display text-merlin-ink">
                      {team.name}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-merlin-muted">
                      {team.description}
                    </p>
                  </article>
                </li>
              )
            })}
          </ul>

          <p className="sr-only" aria-live="polite">
            Página {currentPage + 1} de {pageCount}
          </p>
        </div>
      </div>
      <ButtonScroll targetName="contacto" />
    </section>
  )
}
