import { useState } from "react"
import { Plus } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { Button } from "@/components/ui/Button"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { CreateTeamModal } from "../components/teams/CreateTeamModal"
import { TeamDetailsModal } from "../components/teams/TeamDetailsModal"
import { TeamsGrid } from "../components/teams/TeamsGrid"
import { UpdateTeamModal } from "../components/teams/UpdateTeamModal"
import {
  useEquipmentMutations,
  useEquipmentsList,
} from "@/shared/hooks/useEquipment"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import type {
  CreateEquipmentDto,
  Equipment,
  UpdateEquipmentDto,
} from "@/shared/types"

// Cuadrillas por página: 3 columnas × 2 filas en escritorio
const TEAMS_LIMIT = 12

export function AdminTeam() {
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)

  const {
    equipments,
    total,
    totalPages,
    isPending: isListLoading,
    error,
    refetch,
  } = useEquipmentsList({
    page,
    limit: TEAMS_LIMIT,
    search: debouncedQuery.trim() || undefined,
  })
  const { createEquipment, updateEquipment, deleteEquipment } =
    useEquipmentMutations()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  // Cuadrilla cuyos integrantes se están consultando
  const [viewingTeam, setViewingTeam] = useState<Equipment | null>(null)
  // Cuadrilla que se está editando
  const [editingTeam, setEditingTeam] = useState<Equipment | null>(null)

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * TEAMS_LIMIT + 1
  const lastItem = Math.min(currentPage * TEAMS_LIMIT, total)
  const isFiltered = query.trim() !== ""

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const clearFilters = () => {
    setQuery("")
    setPage(1)
  }

  const handleCreate = async (team: CreateEquipmentDto) => {
    setIsCreating(true)
    const response = await createEquipment(team)
    setIsCreating(false)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo crear la cuadrilla",
        "Revisa los datos o verifica que el nombre no esté registrado.",
      )
      return
    }

    // Se recarga la primera página para que aparezca la cuadrilla recién creada
    setPage(1)
    setIsCreateOpen(false)

    SweetAlert.success(
      "Cuadrilla creada",
      "El equipo ya está disponible para asignarlo a las instalaciones.",
    )
  }

  const handleUpdate = async (id: number, team: UpdateEquipmentDto) => {
    setIsUpdating(true)
    const response = await updateEquipment(id, team)
    setIsUpdating(false)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo actualizar la cuadrilla",
        "Revisa los datos o verifica que el nombre no esté registrado.",
      )
      return
    }

    setEditingTeam(null)

    SweetAlert.success(
      "Cuadrilla actualizada",
      "Los cambios se guardaron correctamente.",
    )
  }

  const handleDelete = async (team: Equipment) => {
    const confirmation = await SweetAlert.confirm(
      "Eliminar cuadrilla",
      `¿Estás seguro de que deseas eliminar la cuadrilla "${team.nameTeam}"? Sus integrantes dejarán de estar asociados.`,
    )

    if (!confirmation.isConfirmed) return

    const response = await deleteEquipment(team.id)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo eliminar la cuadrilla",
        "Inténtalo de nuevo en unos segundos.",
      )
      return
    }

    // Si era el único registro de la página, retrocedo para no quedar en una página vacía
    if (equipments.length === 1 && page > 1) {
      setPage((current) => current - 1)
    }

    SweetAlert.success(
      "Cuadrilla eliminada",
      "El equipo se eliminó correctamente.",
    )
  }

  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div
          className="mx-auto flex w-full flex-col gap-8 px-4 py-6
          md:px-8 md:py-8"
        >
          <HeaderView
            title="Gestión de Cuadrillas"
            subtitle="Administra los equipos o cuadrillas que se puede asignar a las instalaciones"
          >
            <ToolbarView
              query={query}
              onQueryChange={handleQueryChange}
              searchPlaceholder="Buscar equipos o cuadrillas…"
              searchLabel="Buscar equipos o cuadrillas"
              actions={
                <Button
                  size="lg"
                  onClick={() => setIsCreateOpen(true)}
                  className="shrink-0"
                  endIcon={
                    <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
                  }
                >
                  Agregar Cuadrilla
                </Button>
              }
            />
          </HeaderView>

          <section aria-label="Listado de cuadrillas" aria-busy={isListLoading}>
            <TeamsGrid
              teams={equipments}
              loading={isListLoading}
              error={error}
              onRetry={() => void refetch()}
              isFiltered={isFiltered}
              onClearFilters={clearFilters}
              onView={setViewingTeam}
              onEdit={setEditingTeam}
              onDelete={handleDelete}
              pagination={{
                currentPage,
                totalPages: safeTotalPages,
                onPageChange: setPage,
                firstItem,
                lastItem,
                total,
              }}
            />
          </section>
        </div>

        {isCreateOpen && (
          <CreateTeamModal
            isOpen
            onClose={() => setIsCreateOpen(false)}
            onCreate={handleCreate}
            isLoading={isCreating}
          />
        )}

        {viewingTeam && (
          <TeamDetailsModal
            key={`details-${viewingTeam.id}`}
            team={viewingTeam}
            onClose={() => setViewingTeam(null)}
          />
        )}

        {editingTeam && (
          <UpdateTeamModal
            key={`edit-${editingTeam.id}`}
            team={editingTeam}
            onClose={() => setEditingTeam(null)}
            onUpdate={handleUpdate}
            isLoading={isUpdating}
          />
        )}
      </main>
    </AdminLayout>
  )
}
