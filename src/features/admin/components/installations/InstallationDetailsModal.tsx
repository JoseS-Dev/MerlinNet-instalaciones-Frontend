import {
  Activity,
  CalendarDays,
  Clock,
  CreditCard,
  FileImage,
  Fingerprint,
  Gauge,
  House,
  Mail,
  MapPin,
  Phone,
  UserRound,
  UsersRound,
} from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { ImagePreview } from "@/components/ui/ImagePreview"
import { Modal } from "@/components/ui/Modal"
import { Tabs } from "@/components/ui/Tabs"
import { INSTALLATION_TYPE_LABELS } from "@/shared/config/common"
import { EmptyHint } from "@/components/ui/EmptyHint"
import { DetailRowAdmin, DetailSection } from "@/components/ui/DetailRow"
import { formatCalendarDate, formatFullDate, formatTime } from "@/shared/lib/function"
import type { Installation } from "@/shared/types"

interface InstallationDetailsModalProps {
  installation: Installation
  onClose: () => void
}

// Modal de solo lectura con la información de una instalación, organizada por pestañas
export function InstallationDetailsModal({
  installation,
  onClose,
}: InstallationDetailsModalProps) {
  const { address, technicalData } = installation
  const hour = formatTime(installation.hourOfInstallation)

  const technicalRows: Array<[string, string]> = technicalData
    ? (
        [
          ["Tipo de alimentador", technicalData.feederType],
          ["Tipo de buffer", technicalData.bufferType],
          ["Puerto NAP", technicalData.napPort],
          ["Código NAP", technicalData.napCode],
          ["Serial ONU", technicalData.onuSerial],
          ["Valor del receptor", technicalData.receiverValue],
          ["Inicio del drop", technicalData.dropStart],
          ["Fin del drop", technicalData.dropEnd],
        ] as Array<[string, string | undefined]>
      ).filter((row): row is [string, string] => Boolean(row[1]))
    : []

  // Se guardan rutas relativas: `ImagePreview` las resuelve con `resolveAssetUrl`.
  // Ojo con no formar `${UPLOADS_URL}/...` aquí, porque un valor ya absoluto o
  // vacío terminaría produciendo URLs inválidas (`.../undefined`).
  const identificationUrl = installation.urlIdentificationClient?.trim() ?? ""
  const napArchives = (technicalData?.urlsArchives ?? []).filter(
    (archive): archive is string => Boolean(archive?.trim()),
  )
  const hasArchives = Boolean(identificationUrl) || napArchives.length > 0
  const archiveCount = napArchives.length + (identificationUrl ? 1 : 0)

  const personalTab = (
    <div className="flex flex-col gap-6">
      <DetailSection title="Datos del cliente">
        <DetailRowAdmin
          icon={<UserRound className="size-4" strokeWidth={1.75} />}
          label="Nombre"
          value={installation.nameClient}
        />

        <DetailRowAdmin
          icon={<Fingerprint className="size-4" strokeWidth={1.75} />}
          label="Identificación"
          value={installation.identificationClient}
        />

        <DetailRowAdmin
          icon={<Mail className="size-4" strokeWidth={1.75} />}
          label="Correo"
          value={installation.emailClient}
        />

        <DetailRowAdmin
          icon={<Phone className="size-4" strokeWidth={1.75} />}
          label="Teléfono principal"
          value={installation.mainPhoneNumber}
        />

        {installation.secondaryPhoneNumber && (
          <DetailRowAdmin
            icon={<Phone className="size-4" strokeWidth={1.75} />}
            label="Teléfono secundario"
            value={installation.secondaryPhoneNumber}
          />
        )}

        <DetailRowAdmin
          icon={<CalendarDays className="size-4" strokeWidth={1.75} />}
          label="Fecha de nacimiento"
          value={formatCalendarDate(installation.dateOfBirth)}
        />
      </DetailSection>

      <DetailSection title="Datos de la instalación">
        <DetailRowAdmin
          icon={<CreditCard className="size-4" strokeWidth={1.75} />}
          label="Plan"
          value={installation.subscriptionPlan?.name?.trim() || "Sin plan"}
        />

        <DetailRowAdmin
          icon={<UsersRound className="size-4" strokeWidth={1.75} />}
          label="Cuadrilla"
          value={installation.team?.nameTeam?.trim() || "Sin cuadrilla"}
        />

        <DetailRowAdmin
          icon={<House className="size-4" strokeWidth={1.75} />}
          label="Tipo"
          value={
            INSTALLATION_TYPE_LABELS[installation.typeOfInstallation] ??
            installation.typeOfInstallation
          }
        />

        <DetailRowAdmin
          icon={<CalendarDays className="size-4" strokeWidth={1.75} />}
          label="Fecha de instalación"
          value={formatCalendarDate(installation.dateOfInstallation)}
        />

        {hour && (
          <DetailRowAdmin
            icon={<Clock className="size-4" strokeWidth={1.75} />}
            label="Hora"
            value={hour}
          />
        )}

        <DetailRowAdmin
          icon={<Activity className="size-4" strokeWidth={1.75} />}
          label="Estado"
          value={
            <Badge
              variant={installation.status ? "success" : "gold"}
              dot
              dotClassName={
                installation.status ? "bg-merlin-success" : "bg-merlin-gold"
              }
            >
              {installation.status ? "Instalada" : "Instalando"}
            </Badge>
          }
        />
      </DetailSection>
    </div>
  )

  const addressTab = address ? (
    <DetailSection title="Dirección de la instalación">
      <DetailRowAdmin
        icon={<MapPin className="size-4" strokeWidth={1.75} />}
        label="Dirección completa"
        value={address.addressComplete}
      />

      <DetailRowAdmin
        icon={<House className="size-4" strokeWidth={1.75} />}
        label="Urbanización"
        value={address.urbanization || "No registrada"}
      />

      <DetailRowAdmin
        icon={<MapPin className="size-4" strokeWidth={1.75} />}
        label="Calle"
        value={address.street || "No registrada"}
      />

      <DetailRowAdmin
        icon={<House className="size-4" strokeWidth={1.75} />}
        label="Número de casa"
        value={address.houseNumber || "No registrado"}
      />

      {(installation.geoLocationLatitude || installation.geoLocationLongitude) && (
        <DetailRowAdmin
          icon={<MapPin className="size-4" strokeWidth={1.75} />}
          label="Coordenadas"
          value={`${installation.geoLocationLatitude ?? "—"}, ${installation.geoLocationLongitude ?? "—"}`}
        />
      )}
    </DetailSection>
  ) : (
    <EmptyHint message="Esta instalación no tiene una dirección registrada." />
  )

  const technicalTab = technicalRows.length > 0 ? (
    <DetailSection title="Datos técnicos">
      {technicalRows.map(([label, value]) => (
        <DetailRowAdmin
          key={label}
          icon={<Gauge className="size-4" strokeWidth={1.75} />}
          label={label}
          value={value}
        />
      ))}
    </DetailSection>
  ) : (
    <EmptyHint message="Esta instalación no tiene datos técnicos registrados." />
  )

  const archivesTab = hasArchives ? (
    <div className="flex flex-col gap-6">
      {identificationUrl && (
        <DetailSection title="Cédula del cliente">
          <ImagePreview
            src={identificationUrl}
            alt={`Identificación de ${installation.nameClient}`}
            label="Documento de identificación"
            className="sm:col-span-2"
          />
        </DetailSection>
      )}

      {napArchives.length > 0 && (
        <DetailSection title="Fotos de la NAP">
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2 lg:grid-cols-3">
            {napArchives.map((archive, index) => (
              <ImagePreview
                key={`${archive}-${index}`}
                src={archive}
                alt={`Archivo NAP ${index + 1} de ${installation.nameClient}`}
                label={`NAP ${index + 1}`}
              />
            ))}
          </div>
        </DetailSection>
      )}
    </div>
  ) : (
    <EmptyHint message="No hay fotos ni documentos adjuntos a esta instalación." />
  )

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={installation.nameClient}
      description={address?.addressComplete || "Sin dirección registrada"}
      size="xl"
      footer={
        <>
          <p className="text-sm leading-relaxed text-merlin-faint">
            Creada el {formatFullDate(installation.createdAt)}
          </p>

          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </>
      }
    >
      <div className="px-5 py-6 sm:px-7">
        <Tabs
          items={[
            {
              id: "personales",
              label: "Datos personales",
              icon: <UserRound aria-hidden="true" className="size-4" strokeWidth={1.75} />,
              content: personalTab,
            },
            {
              id: "direccion",
              label: "Dirección",
              icon: <MapPin aria-hidden="true" className="size-4" strokeWidth={1.75} />,
              content: addressTab,
            },
            {
              id: "tecnicos",
              label: "Datos técnicos",
              icon: <Gauge aria-hidden="true" className="size-4" strokeWidth={1.75} />,
              content: technicalTab,
            },
            {
              id: "archivos",
              label: "Archivos",
              icon: <FileImage aria-hidden="true" className="size-4" strokeWidth={1.75} />,
              count: archiveCount,
              content: archivesTab,
            },
          ]}
        />
      </div>
    </Modal>
  )
}
