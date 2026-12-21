import { useState } from "react"
import { Handshake, AlertTriangle, Check, Copy, Info, Wrench, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { IconButton } from "@/components/ui/IconButton"
import { Modal } from "@/components/ui/Modal"
import { UserRole } from "@/shared/config/enum"
import { ROLE_LABEL } from "@/shared/config/common"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { buildInvitationLink, formatFullDate } from "@/shared/lib/function"
import { cn } from "@/shared/lib/cn"
import { useCreateInvitationForm } from "@/features/admin/hooks/invitations/useCreateInvitationForm"
import type { CreateInvitation, CreateInvitationResponse } from "@/shared/types"

// Roles a los que se les puede enviar una invitación (backend: Tecnico y Vendedor)
const ROLE_CARDS: ReadonlyArray<{
  value: UserRole
  label: string
  description: string
  icon: LucideIcon
}> = [
  {
    value: UserRole.Tecnico,
    label: "Técnico",
    description: "Resolución de fallas, instalaciones y trabajo en campo.",
    icon: Wrench,
  },
  {
    value: UserRole.Vendedor,
    label: "Vendedor",
    description: "Ventas de planes, atención comercial y seguimiento a clientes.",
    icon: Handshake,
  },
]

interface CreateInvitationModalProps {
  isOpen: boolean
  onClose: () => void
  onCreate: (invitation: CreateInvitation) => void
  isLoading: boolean
  createdInvitation?: CreateInvitationResponse | null
  onCreateAnother?: () => void
}

// Modal de creación de invitaciones para los roles internos
export function CreateInvitationModal({
  isOpen,
  onClose,
  onCreate,
  isLoading,
  createdInvitation = null,
  onCreateAnother,
}: CreateInvitationModalProps) {
  const form = useCreateInvitationForm({ onSubmit: onCreate })
  // Indica qué elemento se copió: el código o el enlace completo
  const [copiedTarget, setCopiedTarget] = useState<"code" | "link" | null>(null)

  const isCreated = createdInvitation !== null
  const createdRoleLabel = createdInvitation
    ? (ROLE_LABEL[createdInvitation.role] ?? "Invitado")
    : "Invitado"
  const CreatedRoleIcon = createdInvitation
    ? (ROLE_CARDS.find((option) => option.value === createdInvitation.role)
        ?.icon ?? Wrench)
    : Wrench
  // El enlace lleva el código dentro: es lo que se comparte con la persona invitada
  const invitationLink = createdInvitation
    ? buildInvitationLink(createdInvitation.code)
    : ""

  const handleClose = () => {
    form.reset()
    setCopiedTarget(null)
    onClose()
  }

  const handleCreateAnother = () => {
    form.reset()
    setCopiedTarget(null)
    onCreateAnother?.()
  }

  // Copia el código o el enlace al portapapeles
  const handleCopy = async (target: "code" | "link") => {
    if (!createdInvitation) return

    const value = target === "link" ? invitationLink : createdInvitation.code

    try {
      await navigator.clipboard.writeText(value)
      setCopiedTarget(target)
      SweetAlert.success(
        target === "link" ? "Enlace copiado" : "Código copiado",
        target === "link"
          ? "Compártelo con la persona invitada para que valide su código."
          : "Ya puedes pegarlo donde lo necesites.",
      )
    } catch {
      SweetAlert.error(
        "No se pudo copiar",
        "Selecciona el texto y cópialo manualmente.",
      )
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isCreated ? "Invitación creada" : "Crear invitación"}
      description={
        isCreated
          ? "El enlace ya está listo. Compártelo con la persona que se va a registrar."
          : "Genera un código de un solo uso para que la persona invitada se registre con el rol que elijas."
      }
      size="md"
      footer={
        isCreated ? (
          <>
            <p className="text-sm leading-relaxed text-merlin-faint">
              El enlace caduca el{" "}
              {createdInvitation && formatFullDate(createdInvitation.expiresAt)}.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
              {onCreateAnother && (
                <Button variant="secondary" onClick={handleCreateAnother}>
                  Crear otra
                </Button>
              )}

              <Button onClick={handleClose}>Cerrar</Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-merlin-faint">
              Se generará un código de un solo uso.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
              <Button variant="secondary" onClick={handleClose}>
                Cancelar
              </Button>

              <Button
                type="submit"
                form="create-invitation-form"
                disabled={!form.canSubmit}
                isLoading={isLoading}
                loadingLabel="Creando…"
              >
                Crear invitación
              </Button>
            </div>
          </>
        )
      }
    >
      {isCreated ? (
        <div className="flex flex-col gap-5 px-5 py-6 sm:px-7">
          <div className="flex flex-col items-center gap-3 text-center">
            <span
              aria-hidden="true"
              className="grid h-14 w-14 place-items-center rounded-full
              bg-merlin-success-soft text-merlin-success"
            >
              <Check className="h-7 w-7" strokeWidth={2.5} />
            </span>

            <p className="text-sm leading-relaxed text-merlin-muted">
              Comparte el enlace con la persona que se registrará como{" "}
              <span className="font-medium text-merlin-ink">
                {createdRoleLabel}
              </span>
              .
            </p>
          </div>

          <div className="flex flex-col gap-4 rounded-merlin border border-merlin-line bg-merlin-bg p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-merlin-faint">
                <CreatedRoleIcon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                {createdRoleLabel}
              </span>

              <Badge variant="gold" dot dotClassName="bg-merlin-gold">
                {createdInvitation?.status}
              </Badge>
            </div>

            {/* El código va dentro del enlace: se muestra para referencia */}
            <div
              className="flex items-center gap-2 rounded-merlin border border-dashed
              border-merlin-line-2 bg-merlin-surface px-4 py-3"
            >
              <code
                className="min-w-0 flex-1 select-all truncate text-center font-mono
                text-lg font-semibold tracking-[0.14em] text-merlin-ink sm:text-xl"
              >
                {createdInvitation?.code}
              </code>

              <IconButton
                label="Copiar código"
                variant="ghost"
                size="sm"
                onClick={() => handleCopy("code")}
              >
                {copiedTarget === "code" ? (
                  <Check
                    aria-hidden="true"
                    className="h-4 w-4 text-merlin-success"
                    strokeWidth={2.5}
                  />
                ) : (
                  <Copy aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                )}
              </IconButton>
            </div>

            {/* Enlace completo: esto es lo que se comparte */}
            <div className="flex flex-col gap-2">
              <span className="text-xs text-merlin-faint">
                Enlace de invitación
              </span>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                <code
                  className="min-w-0 flex-1 break-all rounded-merlin border
                  border-merlin-line bg-merlin-surface px-3 py-2.5 text-xs
                  leading-relaxed text-merlin-muted"
                >
                  {invitationLink}
                </code>

                <Button
                  onClick={() => handleCopy("link")}
                  variant={copiedTarget === "link" ? "secondary" : "primary"}
                  startIcon={
                    copiedTarget === "link" ? (
                      <Check
                        aria-hidden="true"
                        className="h-4 w-4"
                        strokeWidth={2.5}
                      />
                    ) : (
                      <Copy aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                    )
                  }
                  className="w-full shrink-0 sm:w-auto"
                >
                  {copiedTarget === "link" ? "Enlace copiado" : "Copiar enlace"}
                </Button>
              </div>

              <p className="text-xs leading-relaxed text-merlin-faint">
                Al abrirlo, la persona valida el código y continúa con su registro
                como {createdRoleLabel}.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 border-t border-merlin-line pt-4">
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-merlin-faint">Caduca</dt>
                <dd className="text-sm font-medium text-merlin-ink">
                  {createdInvitation &&
                    formatFullDate(createdInvitation.expiresAt)}
                </dd>
              </div>

              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-merlin-faint">Usos disponibles</dt>
                <dd className="text-sm font-medium text-merlin-ink">
                  1 · un solo registro
                </dd>
              </div>
            </dl>
          </div>

          <div
            className="flex items-start gap-2.5 rounded-merlin border border-merlin-gold/30
            bg-merlin-gold-soft px-3.5 py-3"
          >
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-merlin-gold-text"
              strokeWidth={1.75}
            />
            <p className="text-xs leading-relaxed text-merlin-gold-text">
              Por seguridad, el enlace no se vuelve a mostrar. Cópialo o guárdalo
              ahora.
            </p>
          </div>
        </div>
      ) : (
        <form
          id="create-invitation-form"
          className="flex flex-col gap-6 px-5 py-6 sm:px-7"
          onSubmit={form.handleSubmit}
        >
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-lg font-bold text-merlin-muted">
              ¿A quién vas a invitar?
            </legend>

            <div className="grid gap-3">
              {ROLE_CARDS.map((option) => {
                const isSelected = form.role === option.value
                const RoleIcon = option.icon

                return (
                  <label
                    key={option.value}
                    className={cn(
                      "relative flex cursor-pointer items-start gap-4 rounded-merlin border p-4",
                      "transition-colors duration-200 focus-within:outline-2",
                      "focus-within:outline-offset-2 focus-within:outline-merlin-accent",
                      isSelected
                        ? "border-merlin-accent bg-merlin-accent-soft"
                        : "border-merlin-line bg-merlin-surface hover:border-merlin-accent/50 hover:bg-merlin-ghost",
                    )}
                  >
                    <input
                      type="radio"
                      name="invitation-role"
                      value={option.value}
                      checked={isSelected}
                      onChange={() => form.setRole(option.value)}
                      className="sr-only"
                    />

                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid h-12 w-12 shrink-0 place-items-center rounded-merlin",
                        isSelected
                          ? "bg-merlin-accent text-merlin-surface"
                          : "bg-merlin-surface-alt text-merlin-muted",
                      )}
                    >
                      <RoleIcon className="h-6 w-6" strokeWidth={1.75} />
                    </span>

                    <span className="flex flex-col gap-1 pr-6">
                      <span className="font-display text-sm font-semibold text-merlin-ink">
                        {option.label}
                      </span>
                      <span className="text-sm leading-relaxed text-merlin-faint">
                        {option.description}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full border",
                        isSelected
                          ? "border-merlin-accent bg-merlin-accent text-merlin-surface"
                          : "border-merlin-line-2 text-transparent",
                      )}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="flex items-start gap-2.5 rounded-merlin bg-merlin-bg px-3.5 py-3">
            <Info
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-merlin-faint"
              strokeWidth={1.75}
            />

            <p className="text-sm leading-relaxed text-merlin-muted">
              El código se puede canjear una sola vez. Después de crearlo podrás
              copiarlo y compartirlo con la persona invitada.
            </p>
          </div>
        </form>
      )}
    </Modal>
  )
}
