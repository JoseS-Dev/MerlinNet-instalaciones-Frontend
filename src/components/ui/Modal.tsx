import { useEffect, useRef } from "react"
import type { ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "@/shared/lib/cn"
import { useModalClose } from "@/shared/hooks/ui/useModalClose"
import { IconButton } from "@/components/ui/IconButton"

export type ModalProps = {
  isOpen: boolean
  onClose: () => void
  /** Título del diálogo. Se enlaza con `aria-labelledby`. */
  title?: string
  /** Texto secundario bajo el título. */
  description?: string
  /** Contenido del diálogo. */
  children?: ReactNode
  /** Acciones del pie (botones). */
  footer?: ReactNode
  /** Ancho máximo del panel. */
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
}

const modalSizes = {
  sm: "sm:max-w-md",
  md: "sm:max-w-xl",
  lg: "sm:max-w-3xl",
  xl: "sm:max-w-5xl",
} as const

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null)

  useModalClose({ isOpen, onClose, panelRef })

  // Bloquea el scroll del fondo mientras el modal está abierto
  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  const titleId = title ? "modal-title" : undefined
  const descriptionId = description ? "modal-description" : undefined

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-merlin-ink/55
      p-3 backdrop-blur-[2px] sm:p-6"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className={cn(
          "flex max-h-[calc(100dvh-1.5rem)] w-full max-w-full flex-col overflow-hidden",
          "rounded-merlin bg-merlin-surface shadow-merlin-lg",
          "sm:max-h-[calc(100dvh-3rem)]",
          modalSizes[size],
          className,
        )}
      >
        {(title || description) && (
          <header
            className="flex items-start justify-between gap-4 border-b
            border-merlin-line px-5 py-4 sm:px-7 sm:py-5"
          >
            <div className="flex flex-col gap-1">
              {title && (
                <h2
                  id={titleId}
                  className="font-display text-xl font-semibold text-merlin-ink"
                >
                  {title}
                </h2>
              )}

              {description && (
                <p
                  id={descriptionId}
                  className="text-sm leading-relaxed text-merlin-muted"
                >
                  {description}
                </p>
              )}
            </div>

            <IconButton label="Cerrar" variant="ghost" size="sm" onClick={onClose}>
              <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
            </IconButton>
          </header>
        )}

        {children && <div className="flex-1 overflow-y-auto">{children}</div>}

        {footer && (
          <footer
            className="flex flex-col gap-3 border-t border-merlin-line
            bg-merlin-surface px-5 py-4 sm:flex-row sm:items-center
            sm:justify-between sm:px-7"
          >
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}
