import { useState } from "react"
import type { FormEvent } from "react"
import { UserRole } from "@/shared/config/enum"
import type { CreateInvitation } from "@/shared/types"

// Roles que el backend permite asignar en una invitación
const INVITABLE_ROLES: readonly UserRole[] = [
  UserRole.Tecnico,
  UserRole.Vendedor,
]

type UseCreateInvitationFormOptions = {
  onSubmit: (values: CreateInvitation) => void
}

/**
 * Estado y envío del formulario de creación de invitaciones.
 * El backend permite invitar a los roles `Tecnico` y `Vendedor`.
 */
export function useCreateInvitationForm({
  onSubmit,
}: UseCreateInvitationFormOptions) {
  const [role, setRole] = useState<UserRole>(UserRole.Tecnico)

  const canSubmit = INVITABLE_ROLES.includes(role)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!canSubmit) return

    onSubmit({ role })
  }

  const reset = () => setRole(UserRole.Tecnico)

  return {
    role,
    canSubmit,
    handleSubmit,
    setRole,
    reset,
  }
}
