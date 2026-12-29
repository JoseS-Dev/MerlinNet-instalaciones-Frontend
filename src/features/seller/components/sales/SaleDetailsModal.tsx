import { useState } from "react"
import {
  BadgeCheck,
  CalendarDays,
  CreditCard,
  Fingerprint,
  Mail,
  MapPin,
  Phone,
  ShoppingCart,
  UserRound,
} from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { DetailRowAdmin, DetailSection } from "@/components/ui/DetailRow"
import { ImagePreview } from "@/components/ui/ImagePreview"
import { Modal } from "@/components/ui/Modal"
import { useClientIdentificationUrl } from "@/features/seller/hooks/client/useClient"
import { useSaleMutations } from "@/features/seller/hooks/sale/useSale"
import {
  SALE_STATUS_LABELS,
  SALE_STATUS_TRANSITIONS,
  SALE_STATUS_VARIANTS,
} from "@/shared/config/common"
import { SaleStatus } from "@/shared/config/enum"
import { formatCalendarDate, formatPrice } from "@/shared/lib/function"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type { Sale } from "@/shared/types"

type SaleDetailsModalProps = {
  sale: Sale
  onClose: () => void
}

/**
 * Modal de solo lectura con el detalle de una venta: datos del cliente, plan
 * de suscripción, dirección y las transiciones de estado permitidas.
 */
export function SaleDetailsModal({ sale, onClose }: SaleDetailsModalProps) {
  const [status, setStatus] = useState<SaleStatus>(sale.status)
  const [isChanging, setIsChanging] = useState(false)

  const { changeSaleStatus } = useSaleMutations()
  const clientId = sale.client?.id
  const identification = useClientIdentificationUrl(clientId, Boolean(clientId))

  const plan = sale.subscriptionPlan
  const client = sale.client
  const address = sale.address
  const sellerName = sale.seller
    ? `${sale.seller.firstName} ${sale.seller.lastName}`.trim()
    : "—"
  const transitions = SALE_STATUS_TRANSITIONS[status]

  const handleChangeStatus = async (nextStatus: SaleStatus) => {
    const confirmation = await SweetAlert.confirm(
      "Cambiar estado de la venta",
      `¿Deseas pasar la venta de "${client?.nameClient ?? "cliente"}" a ${SALE_STATUS_LABELS[nextStatus]}?`,
      {
        confirmButtonText: "Cambiar estado",
        cancelButtonText: "Cancelar",
        icon: "question",
      },
    )

    if (!confirmation.isConfirmed) return

    setIsChanging(true)
    const response = await changeSaleStatus(sale.id, nextStatus)
    setIsChanging(false)

    if (!response.success) {
      await SweetAlert.error(
        "No se pudo actualizar el estado",
        "Inténtalo de nuevo en unos segundos.",
      )
      return
    }

    setStatus(nextStatus)

    await SweetAlert.success(
      "Estado actualizado",
      `La venta pasó a ${SALE_STATUS_LABELS[nextStatus]}.`,
    )
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Detalle de la venta"
      description={`Venta #${sale.id} registrada el ${formatCalendarDate(sale.dateOfSale)}`}
      size="lg"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Badge
            variant={SALE_STATUS_VARIANTS[status]}
            className="self-start"
          >
            {SALE_STATUS_LABELS[status]}
          </Badge>

          <div className="flex flex-wrap items-center gap-2">
            {transitions.map((nextStatus) => (
              <Button
                key={nextStatus}
                size="sm"
                variant={
                  nextStatus === SaleStatus.Anulado ? "danger" : "primary"
                }
                isLoading={isChanging}
                loadingLabel="Actualizando…"
                onClick={() => handleChangeStatus(nextStatus)}
              >
                {nextStatus === SaleStatus.Activo
                  ? "Activar venta"
                  : "Anular venta"}
              </Button>
            ))}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-6 px-5 py-6 sm:px-7">
        <DetailSection title="Datos de la venta">
          <DetailRowAdmin
            icon={<ShoppingCart className="size-4" strokeWidth={1.75} />}
            label="Plan de suscripción"
            value={plan?.name ?? "Sin plan"}
          />

          <DetailRowAdmin
            icon={<CreditCard className="size-4" strokeWidth={1.75} />}
            label="Precio y duración"
            value={
              plan
                ? `${formatPrice(plan.price)} · ${plan.durationInDays} días`
                : "—"
            }
          />

          <DetailRowAdmin
            icon={<CalendarDays className="size-4" strokeWidth={1.75} />}
            label="Fecha de venta"
            value={formatCalendarDate(sale.dateOfSale)}
          />

          <DetailRowAdmin
            icon={<UserRound className="size-4" strokeWidth={1.75} />}
            label="Vendedor"
            value={sellerName}
          />
        </DetailSection>

        {address && (
          <DetailSection title="Dirección">
            <div className="sm:col-span-2">
              <DetailRowAdmin
                icon={<MapPin className="size-4" strokeWidth={1.75} />}
                label="Dirección completa"
                value={address.addressComplete || "—"}
              />
            </div>
          </DetailSection>
        )}

        {client && (
          <DetailSection title="Datos del cliente">
            <DetailRowAdmin
              icon={<UserRound className="size-4" strokeWidth={1.75} />}
              label="Nombre"
              value={client.nameClient || "—"}
            />

            <DetailRowAdmin
              icon={<Fingerprint className="size-4" strokeWidth={1.75} />}
              label="Identificación"
              value={client.identificationClient || "—"}
            />

            <DetailRowAdmin
              icon={<Mail className="size-4" strokeWidth={1.75} />}
              label="Correo"
              value={client.emailClient || "—"}
            />

            <DetailRowAdmin
              icon={<Phone className="size-4" strokeWidth={1.75} />}
              label="Teléfono principal"
              value={client.mainPhoneNumber || "—"}
            />

            <DetailRowAdmin
              icon={<BadgeCheck className="size-4" strokeWidth={1.75} />}
              label="Fecha de nacimiento"
              value={
                client.dateOfBirth
                  ? formatCalendarDate(client.dateOfBirth)
                  : "—"
              }
            />

            <DetailRowAdmin
              icon={<Phone className="size-4" strokeWidth={1.75} />}
              label="Teléfono secundario"
              value={client.secondaryPhoneNumber || "—"}
            />
          </DetailSection>
        )}

        {client?.urlIdentificationClient && (
          <DetailSection title="Cédula del cliente">
            <div className="sm:col-span-2">
              <ImagePreview
                src={identification.identificationUrl ?? ""}
                alt={`Cédula de ${client.nameClient}`}
                label="Documento de identificación"
                isLoading={identification.loading}
                error={identification.error}
              />
            </div>
          </DetailSection>
        )}
      </div>
    </Modal>
  )
}
