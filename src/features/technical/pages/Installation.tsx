import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { Search, Plus } from "lucide-react"

export function TechnicalInstallation() {
    return (
        <TechnicalLayout>
            <main className="relative w-full flex-1 bg-merlin-bg">
                <div className="mx-auto flex w-full flex-col gap-8
                px-4 py-6 md:px-8 md:py-8">
                  <article className="flex flex-col gap-6 border-b border-merlin-line
                  pb-4 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
                    <div className="flex flex-col gap-2 items-center lg:items-start">
                      <h2 className="font-display text-2xl font-semibold text-merlin-ink
                      md:text-3xl text-center lg:text-left">
                        Todas las Instalaciones
                      </h2>
                      <p className="text-md text-merlin-muted text-center lg:text-left">
                        Visualice todas las instalaciones registradas en el sistema, administre su estado y acceda a la información detallada de cada proyecto
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 md:flex-row md:items-center xl:justify-end">
                      <div className="relative md:w-72">
                        <Search
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3 top-1/2
                          h-4 w-4 -translate-y-1/2 text-merlin-faint"
                          strokeWidth={1.75}
                        />
                        <input
                          type="search"
                          placeholder="Buscar equipos o cuadrillas…"
                          aria-label="Buscar equipos o cuadrillas"
                          maxLength={100}
                          className="h-12 w-full rounded-merlin border border-merlin-line bg-merlin-surface pl-9 pr-3 text-base
                          text-merlin-ink placeholder:text-merlin-faint transition-colors duration-200 focus:border-merlin-accent
                          focus:outline-none focus:ring-2 focus:ring-merlin-accent/30"
                        />
                      </div>
                      <button
                        type="button"
                        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-merlin bg-merlin-accent-2 px-5 
                        font-semibold text-merlin-ink transition-colors duration-200 cursor-pointer hover:bg-merlin-accent 
                       hover:text-merlin-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-merlin-gold-bright"
                      >
                        Nueva Instalación
                        <Plus className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </div>
                  </article>
                </div>
            </main>
        </TechnicalLayout>
    )
}