import { ShieldCheck, ShieldOff, Wrench } from "lucide-react"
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

// Carta de una invitación para el módulo del administrador
export function InvitationCard({ invitation, onRevoke }: InvitationCardProps) {
  const isTechnical = invitation.role === UserRole.Usuario
  const RoleIcon = isTechnical ? Wrench : ShieldCheck
  const roleLabel = ROLE_LABEL[invitation.role] ?? "Usuario"

  const isPending = invitation.status === InvitationStatus.Pendiente

  // Urgencia de la caducidad solo importa mientras la invitación está pendiente
  const daysLeft = Math.ceil(
    (new Date(invitation.expiresAt).getTime() - Date.now()) / 86400000,
  )
  const isExpiringSoon = isPending && daysLeft > 0 && daysLeft <= 3
  const isOverdue = isPending && daysLeft <= 0

  return (
    <article
      className="flex flex-col gap-5 rounded-merlin border border-merlin-line
      bg-merlin-surface p-4 shadow-merlin-sm transition-colors duration-200
      hover:border-merlin-accent/40 sm:p-5"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-merlin
            bg-merlin-accent-soft text-merlin-accent"
          >
            <RoleIcon className="h-5 w-5" strokeWidth={1.75} />
          </span>

          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wide text-merlin-faint">
              Invitación para
            </span>
            <span className="font-display text-base font-semibold text-merlin-ink">
              {roleLabel}
            </span>
          </div>
        </div>

        <Badge
          variant={INVITATION_STATUS_VARIANTS[invitation.status]}
          dot
          dotClassName={INVITATION_STATUS_DOT[invitation.status]}
        >
          {invitation.status}
        </Badge>
      </header>

      {/* Vista previa del código: el completo solo se muestra al crearla */}
      <div
        className="flex items-center justify-between gap-3 rounded-merlin border
        border-dashed border-merlin-line-2 bg-merlin-ghost px-4 py-3"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-merlin-faint">Código</span>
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

      <dl className="flex flex-col gap-2.5 border-b border-merlin-line pb-4">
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

      <footer className="mt-auto flex items-center justify-between gap-3 border-t border-merlin-line pt-4">
        <div className="flex items-center gap-1">
          {onRevoke && isPending ? (
            <IconButton
              label={`Revocar la invitación ••••${invitation.codePreview}`}
              size="sm"
              onClick={() => onRevoke(invitation)}
            >
              <ShieldOff aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </IconButton>
          ) : null}
        </div>

        <span className="text-sm text-merlin-faint">
          {formatRelativeDate(invitation.createdAt)}
        </span>
      </footer>
    </article>
  )
}
