import { NetworkCorner } from "../ui/NetworkCorner"
import { SignalSearch } from "../ui/SignalSearch"

/**
 * Pantalla de carga de la aplicación.
 *
 * Usa el motivo de "señal buscando conexión" de la marca: mientras las rutas
 * lazy terminan de descargarse, el usuario ve que la aplicación está
 * estableciendo la conexión, no una pantalla vacía.
 */
export function Loader() {
  return (
    <main
      aria-busy="true"
      className="relative flex min-h-dvh w-full items-center justify-center
      overflow-hidden bg-merlin-ink px-6 py-16 sm:px-8"
    >
      <NetworkCorner corner="top-right" />
      <NetworkCorner corner="bottom-left" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="absolute h-[min(80vw,520px)] w-[min(80vw,520px)]
          rounded-full bg-merlin-accent/10 blur-3xl" />
        <div className="absolute h-[min(55vw,340px)] w-[min(55vw,340px)]
          rounded-full bg-merlin-accent-2/10 blur-3xl" />
      </div>

      <section
        aria-hidden="true"
        className="relative z-10 flex w-full max-w-md flex-col items-center
        gap-8 text-center sm:gap-9"
      >
        <div
          className="relative flex h-32 w-32 items-center justify-center rounded-full
          border border-white/10 bg-white/5 sm:h-40 sm:w-40"
        >
          <span className="absolute inset-0 rounded-full border border-merlin-accent-2/20" />
          <span className="absolute inset-3 rounded-full border border-white/5" />
          <SignalSearch className="h-20 w-20 sm:h-24 sm:w-24" />
        </div>

        <div className="flex flex-col items-center gap-3">
          <p className="font-serif text-2xl italic leading-tight text-white
            sm:text-3xl">
            Conectando contigo
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-white/60 sm:text-base">
            Estamos preparando tu espacio de soporte.
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-3.5">
          <div
            className="h-0.5 w-48 overflow-hidden rounded-full bg-white/10 sm:w-64"
          >
            <div
              className="h-full w-1/3 rounded-full bg-linear-to-r from-transparent
              via-merlin-accent-2 to-merlin-gold-bright
              animate-loader-sweep motion-reduce:animate-none"
            />
          </div>

          <p className="flex items-center gap-2 font-mono text-[11px] text-white/45
            sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-merlin-gold-bright
              animate-node-pulse motion-reduce:animate-none" />
            Estableciendo conexión
          </p>
        </div>
      </section>

      <p role="status" aria-live="polite" className="sr-only">
        Cargando la página
      </p>
    </main>
  )
}