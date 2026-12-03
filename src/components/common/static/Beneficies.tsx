import { HardHat, LineChart, ListChecks, ShieldCheck } from "lucide-react"

const benefits = [
  {
    icon: ListChecks,
    title: "Registro en el momento",
    description:
      "Levanta la instalación en campo desde el móvil y queda asociada al equipo y a la obra, sin pasar por un Excel a fin de semana.",
  },
  {
    icon: LineChart,
    title: "Control centralizado",
    description:
      "Todo el avance vive en un solo panel. Puedes ver qué instalación está en curso, cuál está detenida y qué falta para cerrarla.",
  },
  {
    icon: ShieldCheck,
    title: "Trazabilidad de cada obra",
    description:
      "Cada instalación queda con responsable, fecha y evidencias. Cuando alguien pregunta por una obra, la respuesta está ahí.",
  },
]

export function Beneficies() {
  return (
    <section
      id="beneficios"
      data-header-theme="dark"
      className="relative isolate flex min-h-[calc(100dvh-6rem)] w-full overflow-hidden bg-merlin-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-merlin-ink)_0%,var(--color-merlin-ink)_45%,transparent_80%)]"
      />

      <div className="relative z-10 mx-auto grid w-full gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <div className="flex flex-col justify-center p-8 w-full sm:p-12">
          <h2 className="text-balance font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.08] tracking-title text-merlin-surface">
            Menos papeleo.
            Más control en campo.
          </h2>

          <p className="mt-5 text-pretty text-sm leading-relaxed text-merlin-surface/65 sm:text-xl">
            Merlin Net nació con una misión clara: acabar con los reportes repetitivos y la información dispersa. 
            Nuestra plataforma permite que cada instalación se documente una sola vez, directamente en el momento en que sucede, 
            creando una fuente única de verdad. Así, los datos fluyen sin fricciones y quedan accesibles al instante para todas las personas 
            y departamentos que los necesiten, cuando los necesiten.
          </p>

          <ul className="mt-6 flex flex-col gap-4 sm:gap-8 w-full">
            {benefits.map((benefit) => {
              const Icon = benefit.icon

              return (
                <li key={benefit.title}>
                  <article className="flex w-full h-full flex-col rounded-[28px] border border-merlin-surface/10 bg-merlin-ink-2/60 p-6 transition-colors duration-300 
                  hover:border-merlin-accent-2/40 hover:bg-merlin-ink-2">
                    <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-merlin-accent/15 text-merlin-accent-2">
                      <Icon className="size-10" strokeWidth={1.6} aria-hidden="true" />
                    </span>

                    <h3 className="mt-5 text-2xl font-semibold text-merlin-surface">
                      {benefit.title}
                    </h3>

                    <p className="mt-2 text-lg leading-relaxed text-merlin-surface/65">
                      {benefit.description}
                    </p>
                  </article>
                </li>
              )
            })}
          </ul>
        </div>

        <aside className="flex flex-col items-center justify-center border border-merlin-surface/10 bg-merlin-ink-2/40 px-8 py-12 text-center sm:px-10">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-merlin-accent/15 text-merlin-accent-2 sm:size-100">
            <HardHat className="size-16 sm:size-82" strokeWidth={1.2} aria-hidden="true" />
          </span>

          <p className="mt-8 text-balance font-serif text-2xl italic leading-snug text-merlin-surface sm:text-[30px]">
            “La magia que te conecta” no es magia: es que todos los que
            instalan, reportan y firman en el mismo lugar.
          </p>

          <div className="mt-8 flex items-center gap-3 border-t border-merlin-surface/10 pt-6">
            <span className="size-2 rounded-full bg-merlin-gold-bright" />
            <span className="text-lg text-merlin-surface/55">
              Instalaciones, equipos y control en un solo sistema
            </span>
          </div>
        </aside>
      </div>
    </section>
  )
}
