import {
  BadgeCheck,
  CalendarDays,
  Fingerprint,
  Mail,
  Phone,
  UserRound,
} from "lucide-react"
import { DetailRowAdmin, DetailSection } from "@/components/ui/DetailRow"
import { ImagePreview } from "@/components/ui/ImagePreview"
import { Modal } from "@/components/ui/Modal"
import { useClientIdentificationUrl } from "@/features/seller/hooks/client/useClient"
import { formatCalendarDate, formatFullDate } from "@/shared/lib/function"
import type { Client } from "@/shared/types"

type ClientDetailsModalProps = {
  client: Client
  onClose: () => void
}

/**
 * Modal de solo lectura con el detalle de un cliente: datos personales
 * y la foto de la cédula si existe.
 */
export function ClientDetailsModal({ client, onClose }: ClientDetailsModalProps) {
  const identification = useClientIdentificationUrl(
    client.id,
    Boolean(client.urlIdentificationClient),
  )

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Detalle del cliente"
      description={`Cliente #${client.id} registrado el ${formatFullDate(client.createdAt)}`}
      size="lg"
    >
      <div className="flex flex-col gap-6 px-5 py-6 sm:px-7">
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
            icon={<Phone className="size-4" strokeWidth={1.75} />}
            label="Teléfono secundario"
            value={client.secondaryPhoneNumber || "—"}
          />

          <DetailRowAdmin
            icon={<BadgeCheck className="size-4" strokeWidth={1.75} />}
            label="Fecha de nacimiento"
            value={
              client.dateOfBirth ? formatCalendarDate(client.dateOfBirth) : "—"
            }
          />

          <DetailRowAdmin
            icon={<CalendarDays className="size-4" strokeWidth={1.75} />}
            label="Registrado"
            value={formatFullDate(client.createdAt)}
          />
        </DetailSection>

        {client.urlIdentificationClient && (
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
