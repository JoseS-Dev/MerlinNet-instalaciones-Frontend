import {
  ArrowUpRight,
  BookOpen,
  LifeBuoy,
  Mail,
  MessageCircle,
  Ticket,
} from "lucide-react"
import { NetworkCorner } from "@/components/ui/NetworkCorner"
import {
  SUPPORT_EMAIL,
  SUPPORT_NUMBER,
  TICKETS_URL,
  WHATSAPP_URL,
} from "@/shared/config/constant"
import { quickGuides } from "@/shared/config/marketing"
import { RevealOnScroll } from "@/shared/ui/RevealOnScroll"

export function Contact() {
  return (
    <RevealOnScroll>
        <section
          id="contacto"
          data-header-theme="dark"
          className="relative isolate flex min-h-[calc(100dvh)] w-full scroll-mt-24 items-center overflow-hidden
        bg-merlin-ink px-6 py-20 sm:scroll-mt-28 sm:px-8 sm:py-24 lg:py-28"
      >
        <NetworkCorner corner="top-right" />
        <NetworkCorner corner="bottom-left" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_25%,rgba(47,165,180,0.12),transparent_58%)]"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-440 flex-col">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div className="flex flex-col justify-center">
              <p className="flex items-center gap-3 font-mono text-eyebrow uppercase tracking-eyebrow text-merlin-gold-bright">
                <span
                  className="h-px w-8 bg-merlin-gold-bright/70"
                  aria-hidden="true"
                />
                Soporte técnico
              </p>

              <h2 className="mt-4 text-balance font-serif text-[clamp(2.75rem,6vw,4.5rem)] italic leading-[0.95] text-merlin-surface">
                Dudas en campo, resueltas
                <span className="text-merlin-gold-bright">.</span>
              </h2>

              <p className="mt-6 max-w-[44ch] text-justify text-pretty text-base leading-relaxed text-merlin-surface/65 sm:text-lg">
                ¿No sabes cómo registrar una instalación, adjuntar evidencias o
                cerrar una obra? El equipo de soporte te guía paso a paso para que
                tu trabajo no se detenga.
              </p>

              <p className="mt-9 inline-flex w-fit items-center gap-2 rounded-pill border border-merlin-surface/10
              bg-merlin-surface/5 px-4 py-2 text-sm text-merlin-surface/70">
                <LifeBuoy
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                Soporte para técnicos y supervisores
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                aria-label={`Escribir al soporte por WhatsApp: ${SUPPORT_NUMBER}`}
                className="group relative overflow-hidden rounded-[26px] bg-merlin-accent-2 p-6
                text-merlin-ink transition-transform duration-200 hover:-translate-y-0.5
                focus-visible:outline-2 focus-visible:outline-offset-4
                focus-visible:outline-merlin-gold-bright sm:col-span-2 sm:p-8
                lg:col-span-1 xl:col-span-2"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-12 size-44 rounded-full bg-merlin-surface/15 blur-2xl"
                />

                <div className="relative flex items-start justify-between gap-4">
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-merlin-ink/10">
                    <MessageCircle
                      className="size-6"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>

                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-merlin-ink
                  text-merlin-surface transition-transform duration-200
                  group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <ArrowUpRight
                      className="size-5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                </div>

                <p className="relative mt-8 font-mono text-[11px] font-medium uppercase tracking-eyebrow text-merlin-ink">
                  WhatsApp de soporte
                </p>
                <p className="relative mt-2 font-display text-2xl font-semibold tracking-title sm:text-3xl">
                  {SUPPORT_NUMBER}
                </p>
                <p className="relative mt-1.5 text-sm text-merlin-ink/85">
                  Cuéntanos qué necesitas y te guiamos paso a paso.
                </p>
              </a>

              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="group flex flex-col justify-between gap-8 rounded-[26px] border
                border-merlin-surface/10 bg-merlin-surface/5 p-5 text-merlin-surface
                transition-colors hover:border-merlin-accent-2/40 hover:bg-merlin-surface/[0.07]
                focus-visible:outline-2 focus-visible:outline-offset-4
                focus-visible:outline-merlin-accent-2 sm:p-6"
              >
                <span className="flex items-center gap-2 text-sm text-merlin-surface/55">
                  <Mail
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Correo de soporte
                </span>

                <span className="flex items-end justify-between gap-3">
                  <span className="wrap-break-word font-display text-base font-medium transition-colors
                  group-hover:text-merlin-accent-2 sm:text-lg">
                    {SUPPORT_EMAIL}
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-merlin-surface/40 transition-all
                    group-hover:-translate-y-0.5 group-hover:translate-x-0.5
                    group-hover:text-merlin-accent-2"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
              </a>

              <a
                href={TICKETS_URL}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col justify-between gap-8 rounded-[26px] border
                border-merlin-surface/10 bg-merlin-surface/5 p-5 text-merlin-surface
                transition-colors hover:border-merlin-accent-2/40 hover:bg-merlin-surface/[0.07]
                focus-visible:outline-2 focus-visible:outline-offset-4
                focus-visible:outline-merlin-accent-2 sm:p-6"
              >
                <span className="flex items-center gap-2 text-sm text-merlin-surface/55">
                  <Ticket
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Mesa de ayuda
                </span>

                <span className="flex items-end justify-between gap-3">
                  <span className="font-display text-base font-medium transition-colors
                  group-hover:text-merlin-accent-2 sm:text-lg">
                    Abrir un ticket
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-merlin-surface/40 transition-all
                    group-hover:-translate-y-0.5 group-hover:translate-x-0.5
                    group-hover:text-merlin-accent-2"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
              </a>

              <div className="rounded-[26px] border border-merlin-surface/10 bg-merlin-surface/5
              p-5 sm:col-span-2 sm:p-6 lg:col-span-1 xl:col-span-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-merlin-surface">
                      Guías rápidas
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-merlin-surface/55">
                      Lo que más preguntan los equipos en campo.
                    </p>
                  </div>

                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full
                  bg-merlin-gold-soft text-merlin-gold-bright">
                    <BookOpen
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                </div>

                <ul className="mt-5 flex flex-col">
                  {quickGuides.map((guide, index) => (
                    <li
                      key={guide.title}
                      className="flex gap-4 border-t border-merlin-surface/10 py-3
                      first:border-t-0 first:pt-0 last:pb-0"
                    >
                      <span
                        aria-hidden="true"
                        className="pt-0.5 font-mono text-sm text-merlin-gold-bright/80"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div>
                        <p className="font-display text-sm font-semibold text-merlin-surface">
                          {guide.title}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-merlin-surface/55">
                          {guide.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </RevealOnScroll>
  )
}
