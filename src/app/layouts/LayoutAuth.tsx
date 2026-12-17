import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/shared/lib/cn';
import { NetworkLines } from '@/components/ui/NetworkLines';
import { NetworkCorner } from '@/components/ui/NetworkCorner';

type AuthShellProps = {
  showLogo?: boolean
  logoClassName?: string
  tagline?: boolean
  title?: string
  titleClassName?: string
  subtitle?: string
  subtitleClassName?: string
  headerAlign?: "center" | "start"
  background?: "lines" | "corners" | "none"
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl"
  paddingY?: "sm" | "md"
  className?: string
  children: ReactNode
  footer?: ReactNode
}

const maxWidths = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
} as const

const paddings = {
  sm: "py-12",
  md: "py-16",
} as const

export function AuthShell({
  showLogo = false,
  logoClassName,
  tagline = false,
  title,
  titleClassName,
  subtitle,
  subtitleClassName,
  headerAlign = "center",
  background = "lines",
  maxWidth = "lg",
  paddingY = "sm",
  className,
  children,
  footer,
}: AuthShellProps) {
  const hasHeader = showLogo || title || subtitle

  return (
    <main
      className={cn(
        "relative flex min-h-dvh w-full items-center justify-center",
        "overflow-hidden bg-merlin-bg px-6 sm:px-8",
        paddings[paddingY],
      )}
    >
      {background === "lines" && <NetworkLines />}
      {background === "corners" && (
        <>
          <NetworkCorner corner="top-right" />
          <NetworkCorner corner="bottom-left" />
        </>
      )}

      <Link
        to="/"
        className="absolute left-4 top-4 z-20 inline-flex items-center gap-2
        rounded-pill px-2 py-1 text-sm text-merlin-muted transition-colors
        duration-200 hover:text-merlin-ink focus-visible:outline-2
        focus-visible:outline-offset-4 focus-visible:outline-merlin-accent
        sm:left-6 sm:top-6"
      >
        <ArrowLeft
          aria-hidden="true"
          className="h-4 w-4"
          strokeWidth={1.75}
        />
        Volver al inicio
      </Link>

      <section
        className={cn(
          "relative z-10 flex w-full flex-col gap-8",
          maxWidths[maxWidth],
          className,
        )}
      >
        {hasHeader && (
          <div
            className={cn(
              "flex flex-col gap-3",
              headerAlign === "center"
                ? "items-center text-center"
                : "items-start text-left",
            )}
          >
            {showLogo && (
              <img
                src="/Logo.svg"
                alt="MerlinNet"
                loading="lazy"
                className={cn("h-20 w-auto sm:h-28 md:h-32", logoClassName)}
              />
            )}

            {tagline && (
              <p className="font-serif text-lg italic text-merlin-accent sm:text-xl">
                La magia que te conecta
              </p>
            )}

            {title && (
              <h1
                className={cn(
                  "font-serif text-2xl italic leading-tight text-merlin-ink sm:text-3xl",
                  titleClassName,
                )}
              >
                {title}
              </h1>
            )}

            {subtitle && (
              <p
                className={cn(
                  "text-base leading-relaxed text-merlin-muted",
                  subtitleClassName,
                )}
              >
                {subtitle}
              </p>
            )}
          </div>
        )}

        {children}

        {footer}
      </section>
    </main>
  )
}