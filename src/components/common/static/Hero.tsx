import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { ButtonScroll } from "@/components/ui/ButtonScroll"
import { NetworkLines } from "@/components/ui/NetworkLines"

export function Hero() {
  return (
    <section
      id="home"
      data-header-theme="light"
      className="relative isolate flex min-h-[calc(100dvh-3rem)] w-full flex-col items-center justify-center overflow-hidden 
      bg-merlin-bg px-6 py-14 sm:min-h-[calc(100dvh-6rem)] sm:py-12"
    >
      <NetworkLines />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-merlin-bg)_0%,var(--color-merlin-bg)_38%,transparent_72%)]"
      />

      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center text-center">
        <h1 className="text-balance font-display text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-title text-merlin-ink">
          Tus instalaciones,{" "}
          <span className="text-merlin-accent">bajo control</span>
          <span className="text-merlin-gold">.</span>
        </h1>

        <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-merlin-muted sm:text-xl">
          La plataforma de Merlin Net para registrar y controlar las instalaciones que realiza tu equipo.
        </p>

        <Link
          to="/registro"
          className="group mt-9 flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-merlin-ink px-6 
          text-sm font-semibold text-merlin-surface shadow-merlin transition-colors hover:bg-merlin-accent focus-visible:outline-none 
          focus-visible:ring-2 focus-visible:ring-merlin-accent focus-visible:ring-offset-2 
          focus-visible:ring-offset-merlin-bg sm:h-14 sm:w-3/5 sm:px-7 sm:text-base"
        >
          Registrar una instalación
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </Link>
      </div>
      <ButtonScroll targetName="beneficios" />
    </section>
  )
}
