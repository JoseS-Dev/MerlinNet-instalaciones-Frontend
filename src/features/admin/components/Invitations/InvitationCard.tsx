import { Handshake, ShieldCheck, ShieldOff, Wrench, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { DetailRow } from "@/components/ui/DetailRow"
import { IconButton } from "@/components/ui/IconButton"
import { PersonChip } from "@/components/ui/PersonChip"
import { InvitationStatus, UserRole } from "@/shared/config/enum"
import {
  INVITATION_STATUS_DOT,
  INVITATION_STATUS_VARIANTS,
  ROLE_LABEL,
} from "@/shared/config/common"
import { formatFullDate, formatRelativeDate } from "@/shared/lib/function"
import { cn } from "@/shared/lib/cn"
import type { Invitation } from "@/shared/types"

interface InvitationCardProps {
  invitation: Invitation
  onRevoke?: (invitation: Invitation) => void
}

// Icono con el que se presenta cada rol en la invitación
const ROLE_ICONS: Record<UserRole, LucideIcon> = {
  [UserRole.Administrador]: ShieldCheck,
  [UserRole.Tecnico]: Wrench,
  [UserRole.Vendedor]: Handshake,
}

/**
 * Carta de una invitación: cabecera con rol destino, vista previa del
 * código, fechas y personas relacionadas.
 */
export function InvitationCard({ invitation, onRevoke }: InvitationCardProps) {
  const RoleIcon = ROLE_ICONS[invitation.role] ?? Wrench
  const roleLabel = ROLE_LABEL[invitation.role] ?? "Sin rol"

  const isPending = invitation.status === InvitationStatus.Pendiente

  // Urgencia de la caducidad solo importa mientras la invitación está pendiente
  const daysLeft = Math.ceil(
    (new Date(invitation.expiresAt).getTime() - Date.now()) / 86400000,
  )
  const isExpiringSoon = isPending && daysLeft > 0 && daysLeft <= 3
  const isOverdue = isPending && daysLeft <= 0

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-merlin border
      border-merlin-line bg-merlin-surface shadow-merlin-sm transition-all
      duration-300 hover:-translate-y-1 hover:border-merlin-accent/40
      hover:shadow-merlin-lg"
    >
      {/* Franja de acento según el estado de la invitación */}
      <span
        aria-hidden="true"
        className={
          isPending
            ? "absolute inset-x-0 top-0 z-10 h-1 bg-linear-to-r from-merlin-gold to-merlin-gold-bright"
            : "absolute inset-x-0 top-0 z-10 h-1 bg-merlin-accent"
        }
      />

      <header
        className="relative overflow-hidden bg-linear-to-br from-merlin-accent
        via-merlin-accent-2 to-merlin-ink px-5 pt-6 pb-8"
      >
        {/* Textura decorativa de la cabecera */}
        <RoleIcon
          aria-hidden="true"
          className="absolute -right-4 -bottom-8 size-40 text-merlin-surface/15
          transition-transform duration-500 group-hover:scale-110"
          strokeWidth={1.1}
        />

        <div className="relative flex items-start justify-between gap-3">
          <span
            aria-hidden="true"
            className="grid size-12 shrink-0 place-items-center rounded-merlin
            bg-merlin-surface/20 text-merlin-surface ring-1 ring-merlin-surface/30
            backdrop-blur-sm transition-colors duration-300
            group-hover:bg-merlin-surface/30"
          >
            <RoleIcon className="size-5" strokeWidth={1.75} />
          </span>

          <Badge
            variant={INVITATION_STATUS_VARIANTS[invitation.status]}
            dot
            dotClassName={INVITATION_STATUS_DOT[invitation.status]}
            className="border-transparent bg-merlin-surface/95 shadow-merlin-sm"
          >
            {invitation.status}
          </Badge>
        </div>

        <div className="relative mt-4 flex flex-col gap-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-eyebrow
            text-merlin-surface/75"
          >
            Invitación para
          </span>

          <h3 className="line-clamp-2 font-display text-xl font-semibold leading-snug text-merlin-surface">
            {roleLabel}
          </h3>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* Vista previa del código: el completo solo se muestra al crearla */}
        <div
          className="flex items-center justify-between gap-3 rounded-merlin border
          border-dashed border-merlin-line-2 bg-merlin-ghost px-4 py-3"
        >
          <div className="flex flex-col gap-0.5">
            <span className="text-xs uppercase tracking-eyebrow text-merlin-faint">
              Código
            </span>
            <span
              className="font-mono text-xl font-semibold tracking-[0.25em] text-merlin-ink"
              title="Solo se guardan los últimos 4 caracteres del código"
            >
              ••••{invitation.codePreview}
            </span>
          </div>

          <span className="max-w-28 text-right text-xs leading-snug text-merlin-faint">
            El código completo solo se muestra al crearla
          </span>
        </div>

        <dl className="flex flex-col gap-2.5">
          <DetailRow label="Creada">
            {formatFullDate(invitation.createdAt)}
          </DetailRow>

          <DetailRow label="Caduca">
            <span
              className={cn(
                isOverdue && "font-medium text-merlin-danger",
                isExpiringSoon && "font-medium text-merlin-gold-text",
              )}
            >
              {formatFullDate(invitation.expiresAt)}
              {isOverdue && " · ya venció"}
              {isExpiringSoon &&
                ` · vence en ${daysLeft} ${daysLeft === 1 ? "día" : "días"}`}
            </span>
          </DetailRow>

          <DetailRow label="Creada por">
            <PersonChip person={invitation.createdBy} />
          </DetailRow>

          <DetailRow label="Usada por">
            {invitation.usedBy ? (
              <PersonChip person={invitation.usedBy} tone="success" />
            ) : (
              <span className="text-sm text-merlin-faint">Aún sin usar</span>
            )}
          </DetailRow>
        </dl>

        <footer className="mt-auto flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1">
            {onRevoke && isPending ? (
              <IconButton
                label={`Revocar la invitación ••••${invitation.codePreview}`}
                size="sm"
                onClick={() => onRevoke(invitation)}
              >
                <ShieldOff aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </IconButton>
            ) : null}
          </div>

          <span className="text-sm text-merlin-faint">
            {formatRelativeDate(invitation.createdAt)}
          </span>
        </footer>
      </div>
    </article>
  )
}
