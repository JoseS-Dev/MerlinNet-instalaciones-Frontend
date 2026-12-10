import { useEffect, useMemo, useState } from "react"
import { useEquipmentUsers } from "@/features/admin/hooks/teams/equipments-users/useEquipmentUsers"

// El backend permite hasta 100 registros por consulta
const MEMBERS_LIMIT = 100

// Carga los integrantes (relación equipo-técnico) de una cuadrilla
export function useTeamMembers(teamId: number) {
  const {
    equipmentUsers,
    getEquipmentUsersByEquipmentId,
    error,
  } = useEquipmentUsers()

  const [hasLoaded, setHasLoaded] = useState(false)

  useEffect(() => {
    let active = true

    void getEquipmentUsersByEquipmentId(teamId, {
      page: 1,
      limit: MEMBERS_LIMIT,
    }).finally(() => {
      if (active) setHasLoaded(true)
    })

    return () => {
      active = false
    }
  }, [getEquipmentUsersByEquipmentId, teamId])

  const members = useMemo(
    () => equipmentUsers.map((relation) => relation.user),
    [equipmentUsers],
  )

  return {
    members,
    relations: equipmentUsers,
    isLoading: !hasLoaded,
    error,
  }
}
