import { useState } from "react"
import type { FormEvent } from "react"
import { UserRole } from "@/shared/config/enum"
import type { CreateInvitation } from "@/shared/types"

type UseCreateInvitationFormOptions = {
  onSubmit: (values: CreateInvitation) => void
}

/**
 * Estado y envío del formulario de creación de invitaciones.
 * El backend solo permite invitar al rol `Usuario` (técnico).
 */
export function useCreateInvitationForm({
  onSubmit,
}: UseCreateInvitationFormOptions) {
  const [role, setRole] = useState<UserRole>(UserRole.Usuario)

  const canSubmit = role === UserRole.Usuario

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!canSubmit) return

    onSubmit({ role })
  }

  const reset = () => setRole(UserRole.Usuario)

  return {
    role,
    canSubmit,
    handleSubmit,
    setRole,
    reset,
  }
}
