import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUp, ArrowUpRight, ChevronDown } from "lucide-react"
import { LayoutStatic } from "@/app/layouts/Layouts"
import { cn } from "@/shared/lib/cn"
import {
  findLegalDocument,
  findOtherLegalDocument,
  LEGAL_CONTACT_EMAIL,
  type LegalBlock,
  type LegalSection,
} from "@/shared/config/Legal"

type LegalProps = {
  slug: string
}

/** Lista vacía estable para los renders sin documento (evita reiniciar el observer). */
const EMPTY_SECTIONS: LegalSection[] = []

const linkFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-merlin-accent"

function formatNumber(index: number) {
  return String(index + 1).padStart(2, "0")
}

/**
 * Resalta la sección visible mientras el usuario lee.
 * Si el navegador no soporta IntersectionObserver (o corre en un test),
 * el índice simplemente no muestra estado activo.
 */
function useActiveSection(sections: LegalSection[]) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "")

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return

    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null)

    if (targets.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )

        const [first] = visible
        if (first) setActiveId(first.target.id)
      },
      { rootMargin: "-140px 0px -60% 0px" },
    )

    for (const target of targets) observer.observe(target)

    return () => observer.disconnect()
  }, [sections])

  return activeId
}

type SectionIndexProps = {
  sections: LegalSection[]
  activeId: string
  label: string
  className?: string
  onNavigate?: () => void
}

function SectionIndex({
  sections,
  activeId,
  label,
  className,
  onNavigate,
}: SectionIndexProps) {
  return (
    <nav aria-label={label} className={className}>
      <ol className="space-y-0.5">
        {sections.map((section, index) => {
          const isActive = section.id === activeId

          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={onNavigate}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "group flex gap-3 rounded-sm py-1.5 text-sm leading-snug transition-colors duration-200",
                  linkFocus,
                  isActive
                    ? "text-merlin-accent"
                    : "text-merlin-faint hover:text-merlin-ink",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pt-0.5 font-mono text-[11px] tabular-nums transition-colors duration-200",
                    isActive
                      ? "text-merlin-accent"
                      : "text-merlin-faint/60 group-hover:text-merlin-accent-2",
                  )}
                >
                  {formatNumber(index)}
                </span>
                <span>{section.title}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function LegalBlockView({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className="mt-4 max-w-[68ch] text-[15px] leading-7 text-merlin-muted
          sm:text-base sm:leading-8">
          {block.text}
        </p>
      )

    case "list":
      return (
        <ul className="mt-5 max-w-[68ch] space-y-2.5">
          {block.items.map((item) => (
            <li
              key={item}
              className="relative pl-5 text-[15px] leading-7 text-merlin-muted
              sm:text-base sm:leading-8"
            >
              <span
                aria-hidden="true"
                className="absolute left-0 top-[0.72em] h-1.5 w-1.5 rounded-full
                bg-merlin-accent-2/70"
              />
              {item}
            </li>
          ))}
        </ul>
      )

    case "table":
      return (
        <div className="mt-6 overflow-x-auto rounded-lg border border-merlin-line
          bg-merlin-surface">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <caption className="sr-only">{block.table.caption}</caption>
            <thead>
              <tr className="bg-merlin-surface-alt/70">
                {block.table.headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="border-b border-merlin-line px-4 py-3 font-mono
                    text-[11px] uppercase tracking-[0.16em] text-merlin-ink-2"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.table.rows.map((row) => (
                <tr key={row[0]} className="align-top">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={`${row[0]}-${cellIndex}`}
                      className={cn(
                        "border-b border-merlin-line/70 px-4 py-3 leading-relaxed",
                        cellIndex === 0
                          ? "font-medium text-merlin-ink"
                          : "text-merlin-muted",
                      )}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )

    case "callout":
      return (
        <p className="mt-6 max-w-[68ch] border-l-2 border-merlin-gold
          bg-merlin-surface-alt/60 px-5 py-4 text-sm leading-7 text-merlin-ink-2">
          {block.text}
        </p>
      )
  }
}

export function Legal({ slug }: LegalProps) {
  const document = findLegalDocument(slug)
  const sections = document?.sections ?? EMPTY_SECTIONS
  const activeId = useActiveSection(sections)
  const [indexOpen, setIndexOpen] = useState(false)

  if (!document) {
    return (
      <LayoutStatic>
        <section
          className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-330
          flex-col items-start gap-6 bg-merlin-bg px-6 py-16 sm:px-8
          md:min-h-[calc(100dvh-6rem)] lg:py-24"
        >
          <h1 className="font-serif text-3xl italic leading-tight text-merlin-ink
          sm:text-4xl lg:text-5xl">
            Documento no encontrado
          </h1>

          <p className="max-w-[65ch] text-base leading-relaxed text-merlin-muted
          sm:text-lg">
            El documento que buscas no existe o cambió de dirección.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/"
              className={cn(
                "text-sm font-medium text-merlin-accent underline underline-offset-4",
                "transition-colors duration-200 hover:text-merlin-accent-2",
                linkFocus,
              )}
            >
              Volver al inicio
            </Link>
            <Link
              to="/terminos"
              className={cn(
                "text-sm font-medium text-merlin-accent underline underline-offset-4",
                "transition-colors duration-200 hover:text-merlin-accent-2",
                linkFocus,
              )}
            >
              Ver términos y condiciones
            </Link>
          </div>
        </section>
      </LayoutStatic>
    )
  }

  const other = findOtherLegalDocument(document.slug)

  return (
    <LayoutStatic>
      <div className="w-full bg-merlin-bg">
        <div className="mx-auto w-full max-w-330 px-6 py-14 sm:px-8 lg:py-20">
          <header id="inicio-documento" className="max-w-3xl scroll-mt-24 md:scroll-mt-32">
            <p className="flex items-center gap-2.5 font-mono text-[11px]
              uppercase tracking-[0.28em] text-merlin-accent">
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-merlin-accent-2"
              />
              Legal · MerlinNet
            </p>

            <h1 className="mt-5 font-serif text-3xl italic leading-tight
              text-merlin-ink sm:text-4xl lg:text-[3.25rem]">
              {document.title}
            </h1>

            <p className="mt-5 max-w-[60ch] text-base leading-relaxed
              text-merlin-muted sm:text-lg">
              {document.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3
              border-t border-merlin-line pt-5 text-sm text-merlin-faint">
              <span>Última actualización: {document.updatedAt}</span>

              {other ? (
                <Link
                  to={other.path}
                  className={cn(
                    "inline-flex items-center gap-1.5 font-medium text-merlin-accent",
                    "transition-colors duration-200 hover:text-merlin-accent-2",
                    linkFocus,
                  )}
                >
                  Leer {other.title.toLowerCase()}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              ) : null}
            </div>
          </header>

          {/* Índice colapsable en móvil */}
          <div className="mt-10 lg:hidden print:hidden">
            <button
              type="button"
              onClick={() => setIndexOpen((open) => !open)}
              aria-expanded={indexOpen}
              aria-controls="indice-movil"
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-lg",
                "border border-merlin-line bg-merlin-surface px-4 py-3 text-left",
                "transition-colors duration-200 hover:border-merlin-accent/40",
                linkFocus,
              )}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.2em]
                text-merlin-faint">
                Índice del documento
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "h-4 w-4 text-merlin-accent transition-transform duration-200",
                  indexOpen && "rotate-180",
                )}
              />
            </button>

            {indexOpen ? (
              <div
                id="indice-movil"
                className="mt-2 rounded-lg border border-merlin-line
                bg-merlin-surface px-4 py-3"
              >
                <SectionIndex
                  sections={sections}
                  activeId={activeId}
                  label="Índice del documento (móvil)"
                  onNavigate={() => setIndexOpen(false)}
                />
              </div>
            ) : null}
          </div>

          <div className="mt-12 grid gap-12 lg:mt-16
            lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
            {/* Índice fijo en escritorio */}
            <aside className="hidden lg:block print:hidden">
              <SectionIndex
                sections={sections}
                activeId={activeId}
                label="Índice del documento"
                className="lg:sticky lg:top-28 max-h-[calc(100dvh-9rem)]
                  overflow-y-auto pr-2"
              />
            </aside>

            <article className="min-w-0">
              <div className="max-w-[68ch] space-y-4">
                {document.intro.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-base leading-8 text-merlin-ink-2 sm:text-lg
                    sm:leading-9"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {document.sections.map((section, index) => (
                <section
                  key={section.id}
                  aria-labelledby={section.id}
                  className="border-t border-merlin-line py-9 first:mt-10
                  first:border-t-0 first:pt-0"
                >
                  <h2
                    id={section.id}
                    className="scroll-mt-24 font-display text-xl font-semibold
                    tracking-tight text-merlin-ink md:scroll-mt-32 sm:text-2xl"
                  >
                    <span
                      aria-hidden="true"
                      className="mr-3 align-middle font-mono text-xs
                      tabular-nums text-merlin-accent-2"
                    >
                      {formatNumber(index)}
                    </span>
                    {section.title}
                  </h2>

                  {section.blocks.map((block, blockIndex) => (
                    <LegalBlockView key={blockIndex} block={block} />
                  ))}
                </section>
              ))}
            </article>
          </div>

          <footer className="mt-6 flex flex-col gap-5 border-t border-merlin-line
            pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <p className="text-sm text-merlin-faint">
                ¿Tienes dudas sobre este documento?
              </p>
              <a
                href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                className={cn(
                  "w-fit text-sm font-medium text-merlin-accent underline underline-offset-4",
                  "transition-colors duration-200 hover:text-merlin-accent-2",
                  linkFocus,
                )}
              >
                {LEGAL_CONTACT_EMAIL}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              <a
                href="#inicio-documento"
                className={cn(
                  "inline-flex items-center gap-1.5 text-merlin-faint",
                  "transition-colors duration-200 hover:text-merlin-ink",
                  linkFocus,
                )}
              >
                <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                Volver arriba
              </a>

              <Link
                to="/"
                className={cn(
                  "inline-flex items-center gap-1.5 text-merlin-faint",
                  "transition-colors duration-200 hover:text-merlin-ink",
                  linkFocus,
                )}
              >
                Volver al inicio
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </LayoutStatic>
  )
}