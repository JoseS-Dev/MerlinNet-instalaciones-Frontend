import {
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  Fingerprint,
  Pencil,
  StepForward,
  Trash2,
  UsersRound,
  Wifi,
} from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { IconButton } from "@/components/ui/IconButton"
import {
  getNextInstallationStatus,
  INSTALLATION_STATUS_BAR,
  INSTALLATION_STATUS_DOT,
  INSTALLATION_STATUS_LABELS,
  INSTALLATION_STATUS_VARIANTS,
} from "@/shared/config/common"
import { formatCalendarDate } from "@/shared/lib/function"
import { cn } from "@/shared/lib/cn"
import type { Installation } from "@/shared/types"

type InstallationCardProps = {
  installation: Installation
  /** Abre la modal con la información detallada de la instalación. */
  onView?: (installation: Installation) => void
  /** Abre la vista de actualización de la instalación. */
  onEdit?: (installation: Installation) => void
  /** Avanza la instalación al siguiente estado del ciclo de vida. */
  onAdvanceStatus?: (installation: Installation) => void
  onDelete?: (installation: Installation) => void
  /**
   * Muestra las acciones de editar y eliminar. Se desactiva en vistas de solo
   * lectura, como la del usuario técnico.
   */
  canManage?: boolean
}

/**
 * Carta de instalación con cabecera degradada, insignia de estado,
 * resumen en fichas y acciones de editar, eliminar y ver detalles.
 */
export function InstallationCard({
  installation,
  onView,
  onEdit,
  onAdvanceStatus,
  onDelete,
  canManage = true,
}: InstallationCardProps) {
  const planName = installation.subscriptionPlan?.name?.trim() || "Sin plan"
  const teamName = installation.team?.nameTeam?.trim() || "Sin cuadrilla"
  const installationDate = formatCalendarDate(installation.dateOfInstallation)
  const status = installation.status
  const nextStatus = getNextInstallationStatus(status)
  const hasFooterActions = canManage || Boolean(onAdvanceStatus)

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-merlin border
      border-merlin-line bg-merlin-surface shadow-merlin-sm transition-all
      duration-300 hover:-translate-y-1 hover:border-merlin-accent/40
      hover:shadow-merlin-lg"
    >
      {/* Franja de acento según el estado de la instalación */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 z-10 h-1",
          INSTALLATION_STATUS_BAR[status],
        )}
      />

      <header
        className="relative overflow-hidden bg-linear-to-br from-merlin-accent
        via-merlin-accent-2 to-merlin-ink px-5 pt-6 pb-8"
      >
        {/* Textura decorativa de la cabecera */}
        <Wifi
          aria-hidden="true"
          className="absolute -right-4 -bottom-8 size-40 text-merlin-surface/15
          transition-transform duration-500 group-hover:scale-110"
          strokeWidth={1.1}
        />

        <div className="relative flex items-start justify-between gap-3">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-merlin
            bg-merlin-surface/20 text-merlin-surface ring-1 ring-merlin-surface/30
            backdrop-blur-sm transition-colors duration-300
            group-hover:bg-merlin-surface/30"
          >
            <Wifi className="size-5" strokeWidth={1.75} />
          </span>

          <Badge
            variant={INSTALLATION_STATUS_VARIANTS[status]}
            dot
            dotClassName={INSTALLATION_STATUS_DOT[status]}
            className="border-transparent bg-merlin-surface/95 shadow-merlin-sm"
          >
            {INSTALLATION_STATUS_LABELS[status]}
          </Badge>
        </div>

        <div className="relative mt-4 flex flex-col gap-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-eyebrow
            text-merlin-surface/75"
          >
            Instalación
          </span>

          <h3
            className="line-clamp-2 font-display text-xl font-semibold leading-snug
            text-merlin-surface"
          >
            {installation.client?.nameClient ?? "Cliente"}
          </h3>

          <p className="inline-flex items-center gap-2 text-sm text-merlin-surface/80">
            <Fingerprint aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            {installation.client?.identificationClient ?? "Sin identificación"}
          </p>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <dl className="grid gap-2.5">
          <div
            className="flex items-center gap-3 rounded-merlin border border-merlin-line
            bg-merlin-bg px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <CreditCard className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Plan
              </dt>
              <dd
                className="truncate text-sm font-semibold text-merlin-ink"
                title={planName}
              >
                {planName}
              </dd>
            </div>
          </div>

          <div
            className="flex items-center gap-3 rounded-merlin border border-merlin-line
            bg-merlin-bg px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <UsersRound className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Cuadrilla
              </dt>
              <dd
                className="truncate text-sm font-semibold text-merlin-ink"
                title={teamName}
              >
                {teamName}
              </dd>
            </div>
          </div>

          <div
            className="flex items-center gap-3 rounded-merlin border border-merlin-line
            bg-merlin-bg px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-merlin
              bg-merlin-accent-soft text-merlin-accent"
            >
              <CalendarDays className="size-4" strokeWidth={1.75} />
            </span>

            <div className="flex min-w-0 flex-col">
              <dt className="text-xs uppercase tracking-eyebrow text-merlin-faint">
                Fecha de instalación
              </dt>
              <dd className="truncate text-sm font-semibold text-merlin-ink">
                {installationDate}
              </dd>
            </div>
          </div>
        </dl>

        <footer
          className={cn(
            "mt-auto flex items-center gap-2 pt-1",
            hasFooterActions ? "justify-between" : "justify-end",
          )}
        >
          {hasFooterActions && (
            <div className="flex items-center gap-1">
              {onAdvanceStatus && (
                <IconButton
                  label={
                    nextStatus
                      ? `Avanzar estado de la instalación de ${installation.client?.nameClient ?? "cliente"} a ${INSTALLATION_STATUS_LABELS[nextStatus]}`
                      : `La instalación de ${installation.client?.nameClient ?? "cliente"} ya está en su estado final`
                  }
                  size="sm"
                  onClick={() => onAdvanceStatus(installation)}
                  disabled={!nextStatus}
                >
                  <StepForward
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.75}
                  />
                </IconButton>
              )}

              {canManage && (
                <>
                  <IconButton
                    label={`Editar instalación de ${installation.client?.nameClient ?? "cliente"}`}
                    size="sm"
                    onClick={() => onEdit?.(installation)}
                    disabled={!onEdit}
                  >
                    <Pencil aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  </IconButton>

                  <IconButton
                    label={`Eliminar instalación de ${installation.client?.nameClient ?? "cliente"}`}
                    size="sm"
                    variant="danger"
                    onClick={() => onDelete?.(installation)}
                    disabled={!onDelete}
                  >
                    <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  </IconButton>
                </>
              )}
            </div>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => onView?.(installation)}
            disabled={!onView}
            endIcon={
              <ArrowUpRight
                aria-hidden="true"
                className="size-4"
                strokeWidth={1.75}
              />
            }
          >
            Ver detalles
          </Button>
        </footer>
      </div>
    </article>
  )
}
