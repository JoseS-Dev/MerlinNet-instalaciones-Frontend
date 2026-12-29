import {
  Activity,
  CalendarDays,
  CreditCard,
  Download,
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
import { useAuth } from "@/app/providers/AuthProvider"
import { UserRole } from "@/shared/config/enum"
import {
  INSTALLATION_STATUS_DOT,
  INSTALLATION_STATUS_LABELS,
  INSTALLATION_STATUS_VARIANTS,
  INSTALLATION_TYPE_LABELS,
} from "@/shared/config/common"
import { EmptyHint } from "@/components/ui/EmptyHint"
import { DetailRowAdmin, DetailSection } from "@/components/ui/DetailRow"
import { formatCalendarDate, formatFullDate } from "@/shared/lib/function"
import { archiveName } from "@/shared/lib/installations"
import { useInstallationMutations } from "@/shared/hooks/installation/useInstallation"
import { useInstallationAssets } from "@/shared/hooks/installation/useInstallationAssets"
import { SweetAlert } from "@/shared/ui/SweetAlert"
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
  const status = installation.status
  const { user } = useAuth()
  const canDownloadNaps = user?.role === UserRole.Administrador
  const {
    downloadInstallationNap,
    downloadInstallationNaps,
    downloadingNapIndex,
    downloadingAllNaps,
  } = useInstallationMutations()
  // Las fotos pueden estar en disco o en S3: el backend devuelve la URL
  // (pública o firmada) de cada archivo
  const assets = useInstallationAssets(installation)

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

  // Clave del archivo de identificación en el almacenamiento (disco o S3).
  // La URL real la resuelve `useInstallationAssets`.
  const identificationUrl = installation.client?.urlIdentificationClient?.trim() ?? ""
  // Se conserva el índice original de `urlsArchives` porque el backend
  // descarga la NAP por posición; filtrar sin guardarlo descargaría otra foto.
  const napArchives = (technicalData?.urlsArchives ?? [])
    .map((archive, index) => ({ url: archive?.trim() ?? "", index }))
    .filter(({ url }) => Boolean(url))
  const hasArchives = Boolean(identificationUrl) || napArchives.length > 0
  const archiveCount = napArchives.length + (identificationUrl ? 1 : 0)

  const handleDownloadNap = async (index: number, url: string) => {
    try {
      await downloadInstallationNap(installation.id, index, archiveName(url))
    } catch (error) {
      SweetAlert.error(
        "No se pudo descargar la NAP",
        error instanceof Error ? error.message : "Inténtalo de nuevo.",
      )
    }
  }

  const handleDownloadAllNaps = async () => {
    try {
      await downloadInstallationNaps(installation.id)
    } catch (error) {
      SweetAlert.error(
        "No se pudieron descargar las NAP",
        error instanceof Error ? error.message : "Inténtalo de nuevo.",
      )
    }
  }

  const personalTab = (
    <div className="flex flex-col gap-6">
      <DetailSection title="Datos del cliente">
        <DetailRowAdmin
          icon={<UserRound className="size-4" strokeWidth={1.75} />}
          label="Nombre"
          value={installation.client?.nameClient ?? "—"}
        />

        <DetailRowAdmin
          icon={<Fingerprint className="size-4" strokeWidth={1.75} />}
          label="Identificación"
          value={installation.client?.identificationClient ?? "—"}
        />

        <DetailRowAdmin
          icon={<Mail className="size-4" strokeWidth={1.75} />}
          label="Correo"
          value={installation.client?.emailClient ?? "—"}
        />

        <DetailRowAdmin
          icon={<Phone className="size-4" strokeWidth={1.75} />}
          label="Teléfono principal"
          value={installation.client?.mainPhoneNumber ?? "—"}
        />

        {installation.client?.secondaryPhoneNumber && (
          <DetailRowAdmin
            icon={<Phone className="size-4" strokeWidth={1.75} />}
            label="Teléfono secundario"
            value={installation.client.secondaryPhoneNumber}
          />
        )}

        <DetailRowAdmin
          icon={<CalendarDays className="size-4" strokeWidth={1.75} />}
          label="Fecha de nacimiento"
          value={installation.client?.dateOfBirth ? formatCalendarDate(installation.client.dateOfBirth) : "—"}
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

        <DetailRowAdmin
          icon={<Activity className="size-4" strokeWidth={1.75} />}
          label="Estado"
          value={
            <Badge
              variant={INSTALLATION_STATUS_VARIANTS[status]}
              dot
              dotClassName={INSTALLATION_STATUS_DOT[status]}
            >
              {INSTALLATION_STATUS_LABELS[status]}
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

      {(installation.geolocationLatitude || installation.geolocationLongitude) && (
        <DetailRowAdmin
          icon={<MapPin className="size-4" strokeWidth={1.75} />}
          label="Coordenadas"
          value={`${installation.geolocationLatitude ?? "—"}, ${installation.geolocationLongitude ?? "—"}`}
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
            src={assets.identificationUrl ?? ""}
            alt={`Identificación de ${installation.client?.nameClient ?? "cliente"}`}
            label="Documento de identificación"
            className="sm:col-span-2"
            isLoading={assets.identificationLoading}
            error={
              assets.identificationError ??
              (assets.identificationUrl
                ? null
                : "No se pudo cargar la foto de identificación")
            }
          />
        </DetailSection>
      )}

      {napArchives.length > 0 && (
        <DetailSection title="Fotos de la NAP">
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2 lg:grid-cols-3">
            {napArchives.map(({ url, index }, position) => {
              const resolvedUrl = assets.napUrls[index] ?? null

              return (
                <ImagePreview
                  key={`${url}-${index}`}
                  src={resolvedUrl ?? ""}
                  alt={`Archivo NAP ${position + 1} de ${installation.client?.nameClient ?? "cliente"}`}
                  label={`NAP ${position + 1}`}
                  isLoading={assets.napLoading}
                  error={
                    assets.napError ??
                    (resolvedUrl ? null : "No se pudo cargar la foto")
                  }
                  onDownload={
                    canDownloadNaps
                      ? () => handleDownloadNap(index, url)
                      : undefined
                  }
                  downloadLabel={`NAP ${position + 1}`}
                  isDownloading={downloadingNapIndex === index}
                />
              )
            })}
          </div>

          {canDownloadNaps && (
            <div className="flex justify-end sm:col-span-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDownloadAllNaps}
                isLoading={downloadingAllNaps}
                loadingLabel="Preparando ZIP…"
                startIcon={
                  <Download
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.75}
                  />
                }
              >
                Descargar todas las NAP
              </Button>
            </div>
          )}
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
      title={installation.client?.nameClient ?? "Instalación"}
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
