import { useState } from "react"
import { Link2, Link2Off, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { SaleLinkModal } from "@/features/installations/components/SaleLinkModal"
import type { InstallationWizardState } from "@/features/installations/hooks/useInstallationWizard"
import { formatCalendarDate } from "@/shared/lib/function"
import type { Sale } from "@/shared/types"

interface SaleLinkPickerProps {
  wizard: InstallationWizardState
}

/**
 * Bloque del primer paso para asociar una venta a la instalación.
 *
 * Muestra la pregunta y el botón "Ver ventas": la lista completa se abre en
 * una modal para no ocupar el paso. Al elegir una venta, sus datos rellenan
 * el cliente (paso 1) y la dirección (paso 2).
 */
export function SaleLinkPicker({ wizard }: SaleLinkPickerProps) {
  const { linkedSale, selectSale, clearSale, form } = wizard
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleSelect = (sale: Sale) => {
    selectSale(sale)
    setIsModalOpen(false)
  }

  return (
    <>
      <div
        className="flex flex-col gap-3 rounded-merlin border border-merlin-line
        bg-merlin-surface px-4 py-3 shadow-merlin-sm sm:flex-row sm:items-center
        sm:justify-between sm:gap-4"
      >
        {linkedSale ? (
          <>
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent text-merlin-surface"
              >
                <Link2 className="size-5" strokeWidth={1.75} />
              </span>

              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[11px] uppercase tracking-eyebrow text-merlin-muted">
                  Venta #{linkedSale.id} asociada
                </span>
                <span className="truncate text-sm font-semibold text-merlin-ink">
                  {linkedSale.client?.nameClient ?? form.nameClient ?? "Cliente sin datos"}
                </span>
                <span className="truncate text-xs text-merlin-muted">
                  {linkedSale.subscriptionPlan?.name ?? "Venta vinculada"} ·{" "}
                  {formatCalendarDate(linkedSale.dateOfSale)}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsModalOpen(true)}
              >
                Cambiar venta
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSale}
                startIcon={
                  <Link2Off aria-hidden="true" className="size-4" strokeWidth={1.75} />
                }
              >
                Quitar
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <ShoppingCart className="size-5" strokeWidth={1.75} />
              </span>

              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-semibold text-merlin-ink">
                  ¿Quieres asociar una venta a esta instalación?
                </span>
                <span className="text-xs leading-relaxed text-merlin-muted">
                  Si el cliente ya tiene una venta registrada, sus datos y su
                  dirección se rellenarán solos.
                </span>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="shrink-0"
            >
              Ver ventas
            </Button>
          </>
        )}
      </div>

      <SaleLinkModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleSelect}
      />
    </>
  )
}
