import { useState } from "react"
import type { FormEvent } from "react"
import { UserRole } from "@/shared/config/enum"
import { EMAIL_REGEX } from "@/shared/validate/registerValidation"
import type { CreateUserAdminDto } from "@/shared/types"

const NAME_MIN_LENGTH = 2

// El backend genera su propia contraseña temporal, pero el DTO exige el campo
// `password` y valida que sea fuerte. Se envía una cadena aleatoria que el
// servidor descarta al crear el usuario.
function createTemporaryPassword() {
  return `Aa1!${crypto.randomUUID().replace(/-/g, "")}`
}

// Hook que administra el estado y el envío del formulario de creación de usuarios
export function useCreateUserForm(
  onCreate: (user: CreateUserAdminDto) => void,
) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [role, setRole] = useState<UserRole>(UserRole.Usuario)

  const isValidEmail = EMAIL_REGEX.test(email.trim())
  const canSubmit =
    firstName.trim().length >= NAME_MIN_LENGTH &&
    lastName.trim().length >= NAME_MIN_LENGTH &&
    isValidEmail

  // Deja el formulario en blanco para la próxima apertura
  const reset = () => {
    setFirstName("")
    setLastName("")
    setEmail("")
    setPhone("")
    setRole(UserRole.Usuario)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return

    const normalizedPhone = phone.trim().replace(/[\s-]/g, "")

    onCreate({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      // El backend valida el teléfono en formato internacional y no acepta null
      phone: normalizedPhone || undefined,
      role,
      password: createTemporaryPassword(),
    })
  }

  return {
    firstName,
    lastName,
    email,
    phone,
    role,
    canSubmit,
    isValidEmail,
    handleSubmit,
    reset,
    setFirstName,
    setLastName,
    setEmail,
    setPhone,
    setRole,
  }
}

export type CreateUserFormState = ReturnType<typeof useCreateUserForm>
