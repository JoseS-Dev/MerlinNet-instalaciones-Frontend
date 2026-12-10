import { useEffect, useMemo, useState } from "react"
import type { FormEvent } from "react"
import { useUsers } from "@/features/auth/hooks/auth/users/useUsers"
import { UserRole } from "@/shared/config/enum"
import type { User } from "@/shared/types"

// El backend permite hasta 100 registros por consulta
const TECHNICIANS_LIMIT = 100
// El backend exige al menos 3 caracteres en el nombre del equipo
const NAME_MIN_LENGTH = 3

// Datos con los que abre el formulario (vacíos al crear, el equipo al actualizar)
type TeamFormInitialValues = {
  nameTeam?: string
  descriptionTeam?: string | null
} | null

// Valores que envía el formulario de una cuadrilla
export type TeamFormValues = {
  nameTeam: string
  descriptionTeam: string | null
  technicianIds: number[]
}

type UseTeamFormOptions = {
  initialValues?: TeamFormInitialValues
  /** Integrantes con los que abre el formulario (solo al actualizar). */
  initialTechnicians?: User[]
  onSubmit: (values: TeamFormValues) => void
}

// Hook que administra el formulario de una cuadrilla (crear y actualizar)
export function useTeamForm({
  initialValues,
  initialTechnicians = [],
  onSubmit,
}: UseTeamFormOptions) {
  const {
    users,
    getAllUsers,
    loading: isLoadingTechnicians,
    error: techniciansError,
  } = useUsers()

  const [nameTeam, setNameTeam] = useState(initialValues?.nameTeam ?? "")
  const [descriptionTeam, setDescriptionTeam] = useState(
    initialValues?.descriptionTeam ?? "",
  )
  const [selectedTechnicians, setSelectedTechnicians] =
    useState<User[]>(initialTechnicians)

  // Los técnicos disponibles se consultan al abrir la modal
  useEffect(() => {
    void getAllUsers({
      page: 1,
      limit: TECHNICIANS_LIMIT,
      role: UserRole.Usuario,
    })
  }, [getAllUsers])

  const technicians = useMemo(
    () => users.filter((user) => user.role === UserRole.Usuario),
    [users],
  )

  const selectedIds = useMemo(
    () => new Set(selectedTechnicians.map((technician) => technician.id)),
    [selectedTechnicians],
  )

  // Solo se ofrecen los técnicos que todavía no están en la lista
  const availableTechnicians = useMemo(
    () => technicians.filter((technician) => !selectedIds.has(technician.id)),
    [technicians, selectedIds],
  )

  const addTechnician = (id: number) => {
    const technician = technicians.find((item) => item.id === id)
    if (!technician) return

    setSelectedTechnicians((current) =>
      current.some((item) => item.id === id) ? current : [...current, technician],
    )
  }

  const removeTechnician = (id: number) => {
    setSelectedTechnicians((current) =>
      current.filter((technician) => technician.id !== id),
    )
  }

  const canSubmit = nameTeam.trim().length >= NAME_MIN_LENGTH

  // Vuelve a los valores con los que se abrió el formulario
  const reset = () => {
    setNameTeam(initialValues?.nameTeam ?? "")
    setDescriptionTeam(initialValues?.descriptionTeam ?? "")
    setSelectedTechnicians(initialTechnicians)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return

    onSubmit({
      nameTeam: nameTeam.trim(),
      // Se envía `null` para poder vaciar la descripción al actualizar
      descriptionTeam: descriptionTeam.trim() || null,
      technicianIds: selectedTechnicians.map((technician) => technician.id),
    })
  }

  return {
    nameTeam,
    descriptionTeam,
    selectedTechnicians,
    availableTechnicians,
    techniciansError,
    isLoadingTechnicians,
    canSubmit,
    handleSubmit,
    reset,
    addTechnician,
    removeTechnician,
    setNameTeam,
    setDescriptionTeam,
  }
}

// Estado completo del formulario, tal como lo devuelve el hook
export type TeamFormState = ReturnType<typeof useTeamForm>
