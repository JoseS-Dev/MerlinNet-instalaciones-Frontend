import { useState } from "react"
import { Plus } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { Button } from "@/components/ui/Button"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { CreateMaterialModal } from "../components/materials/CreateMaterialModal"
import { MaterialsGrid } from "../components/materials/MaterialsGrid"
import { UpdateMaterialModal } from "../components/materials/UpdateMaterialModal"
import {
  useMaterialMutations,
  useMaterialsList,
} from "../hooks/materials/material/useMaterial"
import type {
  CreateMaterialDto,
  Material,
  UpdatedMaterialDto,
} from "@/shared/types"

// Materiales por página: 3 columnas × 2 filas en escritorio
const MATERIALS_LIMIT = 6

export function AdminMaterial() {
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)

  const {
    materials,
    total,
    totalPages,
    isPending: isListLoading,
    error,
    refetch,
  } = useMaterialsList({
    page,
    limit: MATERIALS_LIMIT,
    search: debouncedQuery.trim() || undefined,
  })
  const { createMaterial, updateMaterial } = useMaterialMutations()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * MATERIALS_LIMIT + 1
  const lastItem = Math.min(currentPage * MATERIALS_LIMIT, total)
  const isFiltered = query.trim() !== ""

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const clearFilters = () => {
    setQuery("")
    setPage(1)
  }

  const handleCreate = async (material: CreateMaterialDto) => {
    setIsCreating(true)
    const response = await createMaterial(material)
    setIsCreating(false)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo crear el material",
        "Revisa los datos o verifica que el nombre no esté registrado.",
      )
      return
    }

    // Se recarga la primera página para que aparezca el material recién creado
    setPage(1)
    setIsCreateOpen(false)

    SweetAlert.success(
      "Material creado",
      "El material ya está disponible para asignarlo a las instalaciones.",
    )
  }

  const handleUpdate = async (id: number, material: UpdatedMaterialDto) => {
    setIsUpdating(true)
    const response = await updateMaterial(id, material)
    setIsUpdating(false)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo actualizar el material",
        "Revisa los datos e inténtalo de nuevo.",
      )
      return
    }

    setSelectedMaterial(null)

    SweetAlert.success(
      "Material actualizado",
      "Los cambios se guardaron correctamente.",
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
            title="Gestión de Materiales"
            subtitle="Administra los materiales que se puede asignar a las instalaciones"
          >
            <ToolbarView
              query={query}
              onQueryChange={handleQueryChange}
              searchPlaceholder="Buscar materiales…"
              searchLabel="Buscar materiales"
              actions={
                <Button
                  size="lg"
                  onClick={() => setIsCreateOpen(true)}
                  className="shrink-0"
                  endIcon={
                    <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
                  }
                >
                  Agregar Material
                </Button>
              }
            />
          </HeaderView>

          <section aria-label="Listado de materiales" aria-busy={isListLoading}>
            <MaterialsGrid
              materials={materials}
              loading={isListLoading}
              error={error}
              onRetry={() => void refetch()}
              isFiltered={isFiltered}
              onClearFilters={clearFilters}
              onEdit={setSelectedMaterial}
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
          <CreateMaterialModal
            isOpen
            onClose={() => setIsCreateOpen(false)}
            onCreate={handleCreate}
            isLoading={isCreating}
          />
        )}

        {selectedMaterial && (
          <UpdateMaterialModal
            key={selectedMaterial.id}
            material={selectedMaterial}
            onClose={() => setSelectedMaterial(null)}
            onUpdate={handleUpdate}
            isLoading={isUpdating}
          />
        )}
      </main>
    </AdminLayout>
  )
}
