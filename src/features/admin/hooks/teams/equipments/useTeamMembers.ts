import { useMemo } from "react";
import { useEquipmentUsersByEquipmentId } from "@/features/admin/hooks/teams/equipments-users/useEquipmentUsers";

// El backend permite hasta 100 registros por consulta
const MEMBERS_LIMIT = 100;

// Carga los integrantes (relación equipo-técnico) de una cuadrilla
export function useTeamMembers(teamId: number) {
  const { equipmentUsers, loading, error } = useEquipmentUsersByEquipmentId(
    teamId,
    { page: 1, limit: MEMBERS_LIMIT },
  );

  const members = useMemo(
    () => equipmentUsers.map((relation) => relation.user),
    [equipmentUsers],
  );

  return {
    members,
    relations: equipmentUsers,
    isLoading: loading,
    error,
  };
}
