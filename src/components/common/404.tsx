import { Link } from "react-router-dom"
import { HashLink } from "react-router-hash-link"
import { ArrowLeft, LifeBuoy } from "lucide-react"
import { NetworkCorner } from "../ui/NetworkCorner"
import { SignalSearch } from "../ui/SignalSearch"

export function NotFound() {
  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center
      overflow-hidden bg-merlin-ink px-6 py-16 sm:px-8">
      <NetworkCorner corner="top-right" />
      <NetworkCorner corner="bottom-left" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="absolute h-[min(85vw,560px)] w-[min(85vw,560px)] rounded-full
          bg-merlin-accent/10 blur-3xl" />
        <div className="absolute h-[min(60vw,380px)] w-[min(60vw,380px)] rounded-full
          bg-merlin-accent-2/10 blur-3xl" />
      </div>

      <section className="relative z-10 flex w-full max-w-2xl flex-col
        items-center gap-7 text-center sm:gap-8">
        <div className="relative flex h-28 w-28 items-center justify-center
          rounded-full border border-white/10 bg-white/5 sm:h-36 sm:w-36">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border
            border-merlin-accent-2/20"
          />
          <SignalSearch className="h-16 w-16 sm:h-20 sm:w-20" />
        </div>

        <p className="sr-only">Error 404</p>

        <p
          aria-hidden="true"
          className="bg-linear-to-r from-merlin-gold-bright via-merlin-accent-2
          to-white bg-clip-text font-serif text-8xl italic leading-none
          tracking-tight text-transparent sm:text-9xl lg:text-[11rem]"
        >
          404
        </p>

        <div className="flex flex-col items-center gap-4">
          <h1 className="font-serif text-2xl italic leading-tight text-white
            sm:text-3xl lg:text-5xl">
            No encontramos esa página
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-white/60
            sm:text-xl lg:text-2xl">
            La dirección que buscas no está en nuestra red. Puede que el
            enlace haya cambiado o que el ticket ya no exista.
          </p>
        </div>

        <div className="mt-2 flex w-full flex-col items-stretch gap-3
          sm:flex-row sm:items-center sm:justify-center sm:gap-4">
          <Link
            to="/"
            className="inline-flex h-12 w-full items-center justify-center gap-2
            rounded-pill bg-merlin-accent-2 px-6 font-semibold text-merlin-ink
            transition-colors duration-200 hover:bg-merlin-accent
            hover:text-merlin-surface focus-visible:outline-2
            focus-visible:outline-offset-4 focus-visible:outline-merlin-gold-bright
            sm:w-auto sm:px-7"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-5 w-5 shrink-0"
              strokeWidth={1.75}
            />
            Volver al inicio
          </Link>

          <HashLink
            to="/#contact"
            className="inline-flex h-12 w-full items-center justify-center gap-2
            rounded-pill border border-white/15 px-6 font-medium text-white/80
            transition-colors duration-200 hover:border-merlin-accent-2
            hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4
            focus-visible:outline-merlin-accent-2 sm:w-auto sm:px-7"
          >
            <LifeBuoy
              aria-hidden="true"
              className="h-5 w-5 shrink-0"
              strokeWidth={1.75}
            />
            Contactar soporte
          </HashLink>
        </div>
      </section>
    </main>
  )
}