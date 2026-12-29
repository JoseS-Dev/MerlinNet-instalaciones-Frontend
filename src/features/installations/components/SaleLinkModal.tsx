import { useState } from "react"
import {
  CalendarDays,
  Fingerprint,
  MapPin,
  Search,
  ShoppingCart,
} from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { EmptyState } from "@/components/ui/EmptyState"
import { Input } from "@/components/ui/Input"
import { Modal } from "@/components/ui/Modal"
import { Pagination } from "@/components/ui/Pagination"
import {
  SALE_STATUS_DOT,
  SALE_STATUS_LABELS,
  SALE_STATUS_VARIANTS,
} from "@/shared/config/common"
import { useSalesForInstallation } from "@/shared/hooks/useSalesForInstallation"
import { formatCalendarDate } from "@/shared/lib/function"
import type { Sale } from "@/shared/types"

interface SaleLinkModalProps {
  isOpen: boolean
  onClose: () => void
  /** Venta elegida: se asocia a la instalación y se rellenan los pasos 1 y 2. */
  onSelect: (sale: Sale) => void
}

// Ventas por página en el listado de la modal
const SALES_PER_PAGE = 6

/**
 * Modal con el listado de ventas para asociar una a la instalación.
 *
 * Al elegir una venta se rellenan automáticamente los datos del cliente
 * (paso 1) y la dirección (paso 2) del asistente.
 */
export function SaleLinkModal({ isOpen, onClose, onSelect }: SaleLinkModalProps) {
  const { sales, total, totalPages, page, setPage, query, setQuery, loading, error } =
    useSalesForInstallation({ limit: SALES_PER_PAGE, enabled: isOpen })

  const [pendingSale, setPendingSale] = useState<Sale | null>(null)

  const handleSelect = (sale: Sale) => {
    setPendingSale(sale)
  }

  const handleConfirm = () => {
    if (!pendingSale) return
    onSelect(pendingSale)
    setPendingSale(null)
  }

  const firstItem = total === 0 ? 0 : (page - 1) * SALES_PER_PAGE + 1
  const lastItem = Math.min(page * SALES_PER_PAGE, total)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Asociar una venta"
      description="Elige la venta del cliente: sus datos y su dirección se rellenarán en los pasos 1 y 2."
      size="lg"
      footer={
        pendingSale ? (
          <div className="flex flex-col gap-18 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-merlin-ink">
              ¿Asociar la venta #{pendingSale.id} de{" "}
              <span className="font-semibold">
                {pendingSale.client?.nameClient ?? "cliente sin datos"}
              </span>{" "}
              a esta instalación?
            </p>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingSale(null)}
                className="rounded-merlin border border-merlin-line bg-merlin-surface px-4 py-2
                text-sm font-medium text-merlin-ink transition-colors duration-200
                hover:border-merlin-accent hover:text-merlin-accent focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-merlin-accent"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-merlin bg-merlin-accent px-4 py-2 text-sm font-semibold
                text-merlin-surface transition-colors duration-200 hover:bg-merlin-accent-2
                focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-merlin-accent"
              >
                Asociar venta
              </button>
            </div>
          </div>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4 px-5 py-5 sm:px-7">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por cliente, identificación, plan o dirección…"
          aria-label="Buscar ventas"
          maxLength={100}
          startIcon={<Search aria-hidden="true" className="size-4" strokeWidth={1.75} />}
        />

        {loading && sales.length === 0 ? (
          <div className="flex flex-col gap-2" aria-hidden="true">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-merlin border border-merlin-line
                bg-merlin-bg"
              />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="text-sm text-merlin-danger">
            {error}
          </p>
        ) : sales.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="size-12" strokeWidth={1.5} />}
            title="No encontramos ventas"
            description={
              query.trim()
                ? "Prueba con otro nombre, identificación o dirección."
                : "Todavía no hay ventas registradas."
            }
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {sales.map((sale) => (
              <li key={sale.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(sale)}
                  className="flex w-full flex-col gap-2 rounded-merlin border border-merlin-line
                  bg-merlin-bg px-4 py-3 text-left transition-colors duration-200
                  hover:border-merlin-accent hover:bg-merlin-accent-soft/40
                  focus-visible:outline-2 focus-visible:outline-offset-2
                  focus-visible:outline-merlin-accent"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <ShoppingCart
                      aria-hidden="true"
                      className="size-4 shrink-0 text-merlin-accent"
                      strokeWidth={1.75}
                    />
                    <span className="truncate text-sm font-semibold text-merlin-ink">
                      {sale.client?.nameClient ?? "Cliente sin datos"}
                    </span>
                    <Badge
                      variant={SALE_STATUS_VARIANTS[sale.status]}
                      size="sm"
                      dot
                      dotClassName={SALE_STATUS_DOT[sale.status]}
                    >
                      {SALE_STATUS_LABELS[sale.status]}
                    </Badge>
                    <span className="text-xs text-merlin-faint">Venta #{sale.id}</span>
                  </span>

                  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-merlin-muted">
                    <span className="inline-flex items-center gap-1">
                      <Fingerprint
                        aria-hidden="true"
                        className="size-3.5"
                        strokeWidth={1.75}
                      />
                      {sale.client?.identificationClient ?? "Sin identificación"}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <MapPin
                        aria-hidden="true"
                        className="size-3.5"
                        strokeWidth={1.75}
                      />
                      {sale.address?.addressComplete ?? "Sin dirección"}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <CalendarDays
                        aria-hidden="true"
                        className="size-3.5"
                        strokeWidth={1.75}
                      />
                      {formatCalendarDate(sale.dateOfSale)}
                    </span>

                    <span>{sale.subscriptionPlan?.name ?? "Sin plan"}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {!loading && !error && totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            label="Paginación de ventas"
            summary={`Mostrando ${firstItem}–${lastItem} de ${total} ventas`}
          />
        )}
      </div>
    </Modal>
  )
}
