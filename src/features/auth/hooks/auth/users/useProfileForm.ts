import { useState } from "react"
import type { FormEvent } from "react"
import { useAuth } from "@/app/providers/AuthProvider"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { useUserMutations } from "./useUsers"
import {
  ROLE_LABEL,
  strengthBarColors,
  strengthLabels,
} from "@/shared/config/common"
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/shared/config/constant"
import { getPasswordStrength } from "@/shared/lib/function"
import type { UpdateUserDto } from "@/shared/types"

// Valores de la sección de información personal
export type ProfileAccountValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// El backend exige formato internacional (con código de país), así que el "+"
// no es opcional aquí.
const PHONE_REGEX = /^\+\d[\d\s-]{6,19}$/
const NAME_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/
const NAME_MIN_LENGTH = 2
const NAME_MAX_LENGTH = 50

/**
 * Administra el perfil del usuario autenticado: datos personales, contraseña
 * y eliminación de la cuenta. Mientras no se edita, los valores se leen
 * directamente del contexto de autenticación.
 */
export function useProfileForm() {
  const { user, isLoading, refreshUser, logout } = useAuth()
  const { updateUser, deleteUser, loading } = useUserMutations()

  // Borrador de los datos: `null` significa modo lectura
  const [draft, setDraft] = useState<ProfileAccountValues | null>(null)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [deleting, setDeleting] = useState(false)

  const savedValues: ProfileAccountValues = {
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  }

  const values = draft ?? savedValues
  const editing = draft !== null

  const displayName = `${values.firstName} ${values.lastName}`.trim()
  const initials =
    `${values.firstName.charAt(0)}${values.lastName.charAt(0)}`.toUpperCase() ||
    "?"

  const strength = getPasswordStrength(password)
  const strengthBars = [1, 2, 3, 4].map((step) =>
    step <= strength
      ? strengthBarColors[strength as keyof typeof strengthBarColors]
      : "bg-merlin-line",
  )

  const handleAccountChange = (
    field: keyof ProfileAccountValues,
    value: string,
  ) => {
    setDraft((current) => ({ ...(current ?? savedValues), [field]: value }))
  }

  const resetPasswordFields = () => {
    setPassword("")
    setConfirmPassword("")
  }

  const startEditing = () => {
    if (!user) return

    setDraft(savedValues)
    resetPasswordFields()
  }

  // Vuelve a los datos guardados en el perfil
  const cancelEditing = () => {
    setDraft(null)
    resetPasswordFields()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!user) {
      SweetAlert.error(
        "Sesión no disponible",
        "Vuelve a iniciar sesión para editar tu perfil.",
      )
      return
    }

    const firstName = values.firstName.trim()
    const lastName = values.lastName.trim()
    const email = values.email.trim()
    const phone = values.phone.trim()

    if (firstName.length < NAME_MIN_LENGTH || lastName.length < NAME_MIN_LENGTH) {
      SweetAlert.error(
        "Datos incompletos",
        `El nombre y el apellido deben tener al menos ${NAME_MIN_LENGTH} caracteres.`,
      )
      return
    }

    if (
      firstName.length > NAME_MAX_LENGTH ||
      lastName.length > NAME_MAX_LENGTH ||
      !NAME_REGEX.test(firstName) ||
      !NAME_REGEX.test(lastName)
    ) {
      SweetAlert.error(
        "Nombre inválido",
        "El nombre y el apellido solo pueden tener letras, espacios, apóstrofes o guiones.",
      )
      return
    }

    if (!EMAIL_REGEX.test(email)) {
      SweetAlert.error(
        "Correo inválido",
        "Escribe un correo electrónico válido.",
      )
      return
    }

    if (phone !== "" && !PHONE_REGEX.test(phone)) {
      SweetAlert.error(
        "Teléfono inválido",
        "Escribe un número de teléfono válido (por ejemplo +58 414 000 0000).",
      )
      return
    }

    const wantsPasswordChange = password !== "" || confirmPassword !== ""

    if (wantsPasswordChange) {
      if (password !== confirmPassword) {
        SweetAlert.error(
          "Las contraseñas no coinciden",
          "Verifica la nueva contraseña y su confirmación.",
        )
        return
      }

      if (
        password.length < PASSWORD_MIN_LENGTH ||
        password.length > PASSWORD_MAX_LENGTH
      ) {
        SweetAlert.error(
          "Contraseña inválida",
          `La contraseña debe tener entre ${PASSWORD_MIN_LENGTH} y ${PASSWORD_MAX_LENGTH} caracteres.`,
        )
        return
      }

      const isStrong =
        /[a-z]/.test(password) &&
        /[A-Z]/.test(password) &&
        /\d/.test(password) &&
        /[^A-Za-z0-9]/.test(password)

      if (!isStrong) {
        SweetAlert.error(
          "Contraseña débil",
          "Debe incluir al menos una mayúscula, una minúscula, un número y un símbolo.",
        )
        return
      }
    }

    // El backend valida el teléfono en formato internacional y rechaza `null`:
    // se envía sin espacios ni guiones y se omite cuando está vacío.
    const normalizedPhone = phone.replace(/[\s-]/g, "")

    const payload: UpdateUserDto = {
      firstName,
      lastName,
      email,
      phone: normalizedPhone || undefined,
    }

    if (wantsPasswordChange) payload.password = password

    const response = await updateUser(user.id, payload)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo actualizar",
        "Revisa los datos e inténtalo de nuevo en unos segundos.",
      )
      return
    }

    await refreshUser()

    setDraft(null)
    resetPasswordFields()

    SweetAlert.success(
      "Perfil actualizado",
      "Tus datos se guardaron correctamente.",
    )
  }

  // Elimina la cuenta del usuario autenticado y cierra la sesión
  const handleDeleteAccount = async () => {
    if (!user) return

    const confirmation = await SweetAlert.confirm(
      "Eliminar cuenta",
      "Se eliminará tu cuenta y no podrás volver a iniciar sesión con este correo. Esta acción no se puede deshacer.",
      { confirmButtonText: "Sí, eliminar mi cuenta" },
    )

    if (!confirmation.isConfirmed) return

    setDeleting(true)
    const response = await deleteUser(user.id)
    setDeleting(false)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo eliminar la cuenta",
        "Inténtalo de nuevo en unos segundos.",
      )
      return
    }

    void SweetAlert.success(
      "Cuenta eliminada",
      "Tu cuenta fue eliminada. Cerraremos tu sesión.",
    )

    logout()
  }

  return {
    user,
    isLoading,
    loading,
    deleting,
    editing,
    values,
    displayName,
    initials,
    roleLabel: user ? ROLE_LABEL[user.role] : "",
    verified: user?.verified ?? false,
    createdAt: user?.createdAt,
    password,
    confirmPassword,
    strengthBars,
    strengthLabel: strengthLabels[strength],
    minLength: PASSWORD_MIN_LENGTH,
    maxLength: PASSWORD_MAX_LENGTH,
    handleAccountChange,
    handleSubmit,
    startEditing,
    cancelEditing,
    handleDeleteAccount,
    setPassword,
    setConfirmPassword,
  }
}

export type ProfileFormState = ReturnType<typeof useProfileForm>
