import { HashLink } from "react-router-hash-link"
import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"
import { landingLinks } from "@/shared/config/navigation"
import { INFO_COMPANY } from "@/shared/config/common"
import { MAIN_SITE_URL } from "@/shared/config/constant"
import { RevealOnScroll } from "@/shared/ui/RevealOnScroll"

const linkBase =
  "transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-merlin-accent"

const columnTitle =
  "font-mono text-[11px] font-medium uppercase tracking-eyebrow text-merlin-faint"

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <RevealOnScroll>
      <footer className="w-full border-t border-merlin-line bg-merlin-surface">
        <div className="mx-auto w-full max-w-440 px-6 py-12 sm:px-8 sm:py-16 lg:py-20">
          <div className="grid gap-10 sm:grid-cols-2 sm:gap-12 lg:grid-cols-[1.15fr_0.85fr_1fr_0.85fr] lg:gap-16">
            <div className="flex flex-col items-start gap-5">
              <img
                src="/Logo.svg"
                alt="Merlin Net"
                loading="lazy"
                className="h-12 w-auto sm:h-14"
                loading="lazy"
              />

              <p className="font-serif text-lg italic text-merlin-ink sm:text-xl">
                La magia que te conecta.
              </p>

              <a
                href={MAIN_SITE_URL}
                target="_blank"
                rel="noreferrer"
                className={`${linkBase} group inline-flex w-full items-center justify-center gap-2
                rounded-pill border border-merlin-accent px-5 py-2.5 text-sm font-medium
                text-merlin-accent hover:bg-merlin-accent hover:text-merlin-surface sm:w-auto`}
              >
                Visita merlinnet.com.ve
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200
                  group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                />
              </a>
            </div>

            <nav
              aria-label="Navegación del pie de página"
              className="flex flex-col gap-5"
            >
              <h2 className={columnTitle}>Navegación</h2>

              <ul className="flex flex-col gap-3">
                {landingLinks.map((link) => (
                  <li key={link.path}>
                    <HashLink
                      to={link.path}
                      className={`${linkBase} text-sm text-merlin-ink hover:text-merlin-accent`}
                    >
                      {link.name}
                    </HashLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-col gap-5">
              <h2 className={columnTitle}>Contacto</h2>

              <ul className="flex flex-col gap-3">
                {INFO_COMPANY.map((info) => {
                  const Icon = info.icon

                  return (
                    <li key={info.label}>
                      <a
                        href={info.href}
                        target={info.external ? "_blank" : undefined}
                        rel={info.external ? "noreferrer" : undefined}
                        className={`${linkBase} flex items-center gap-2 text-sm text-merlin-ink hover:text-merlin-accent`}
                      >
                        <Icon
                          aria-hidden="true"
                          className="size-4 shrink-0 text-merlin-faint"
                          strokeWidth={1.75}
                        />
                        {info.value}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="flex flex-col gap-5">
              <h2 className={columnTitle}>Legal</h2>

              <ul className="flex flex-col gap-3">
                <li>
                  <Link
                    to="/terminos"
                    className={`${linkBase} text-sm text-merlin-ink hover:text-merlin-accent`}
                  >
                    Términos y condiciones
                  </Link>
                </li>

                <li>
                  <Link
                    to="/politicas"
                    className={`${linkBase} text-sm text-merlin-ink hover:text-merlin-accent`}
                  >
                    Políticas de privacidad
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-merlin-line pt-6 text-xs
          text-merlin-muted sm:mt-14 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
            <p>
              merlinnet.com.ve © {CURRENT_YEAR} Merlín Net, C.A.
            </p>

            <p className="font-serif text-sm italic sm:text-base">
              Soporte para tu equipo en campo.
            </p>
          </div>
        </div>
      </footer>
    </RevealOnScroll>
  )
}
