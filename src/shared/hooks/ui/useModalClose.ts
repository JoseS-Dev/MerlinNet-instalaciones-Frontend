import { useEffect } from "react"
import type { RefObject } from "react"

type UseModalCloseProps = {
  isOpen: boolean
  onClose: () => void
  panelRef: RefObject<HTMLDivElement | null>
  ignoreEscape?: boolean
}

/** Cierra el modal al hacer clic fuera del panel o al pulsar Escape. */
export function useModalClose({
  isOpen,
  onClose,
  panelRef,
  ignoreEscape = false,
}: UseModalCloseProps) {
  useEffect(() => {
    if (!isOpen) return

    const onClickOutside = (event: MouseEvent) => {
      if (!panelRef.current) return
      if (panelRef.current.contains(event.target as Node)) return
      onClose()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || ignoreEscape) return
      onClose()
    }

    document.addEventListener("mousedown", onClickOutside)
    document.addEventListener("keydown", onKeyDown)

    return () => {
      document.removeEventListener("mousedown", onClickOutside)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen, onClose, panelRef, ignoreEscape])
}
