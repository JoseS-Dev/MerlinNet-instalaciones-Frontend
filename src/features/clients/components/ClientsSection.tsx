import { useEffect, useState } from "react"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import {
  useClientMutations,
  useClientsList,
} from "@/features/seller/hooks/client/useClient"
import type { Client } from "@/shared/types"
import { ClientDetailsModal } from "./ClientDetailsModal"
import { ClientEditModal } from "./ClientEditModal"
import { ClientsGrid } from "./ClientsGrid"

// Clientes por página: 3 columnas × 2 filas en escritorio
const CLIENTS_LIMIT = 6

type ClientsSectionProps = {
  /** Solo el administrador puede eliminar clientes. */
  canDelete?: boolean
}

/**
 * Listado paginado de clientes con búsqueda. Lo comparten el panel del
 * administrador y el del vendedor; la eliminación se habilita con `canDelete`.
 */
export function ClientsSection({ canDelete = false }: ClientsSectionProps) {
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebouncedValue(query)
  const [viewingClient, setViewingClient] = useState<Client | null>(null)
  const [editingClient, setEditingClient] = useState<Client | null>(null)

  const { clients, total, totalPages, loading, error, refetch } = useClientsList({
    page,
    limit: CLIENTS_LIMIT,
    search: debouncedQuery.trim() || undefined,
  })
  const { deleteClient, updateClient, loading: isUpdating } = useClientMutations()

  // Si el backend devuelve menos páginas de las que había, retrocedo
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * CLIENTS_LIMIT + 1
  const lastItem = Math.min(currentPage * CLIENTS_LIMIT, total)
  const isFiltered = query.trim() !== ""

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const clearFilters = () => {
    setQuery("")
    setPage(1)
  }

  const handleUpdate = async (id: number, data: FormData) => {
    try {
      const response = await updateClient(id, data)

      if (!response.success) {
        SweetAlert.error(
          "No se pudo actualizar el cliente",
          "Revisa los datos o verifica que la identificación no esté registrada.",
        )
        return false
      }

      SweetAlert.success(
        "Cliente actualizado",
        "Los cambios se guardaron correctamente.",
      )
      return true
    } catch {
      SweetAlert.error(
        "No se pudo actualizar el cliente",
        "Inténtalo de nuevo en unos segundos.",
      )
      return false
    }
  }

  const handleDelete = async (client: Client) => {
    const confirmation = await SweetAlert.confirm(
      "Eliminar cliente",
      `¿Estás seguro de que deseas eliminar a "${client.nameClient || "este cliente"}"? Esta acción no se puede deshacer.`,
    )

    if (!confirmation.isConfirmed) return

    const response = await deleteClient(client.id)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo eliminar el cliente",
        "Inténtalo de nuevo en unos segundos.",
      )
      return
    }

    // Si era el único registro de la página, retrocedo para no quedar en una página vacía
    if (clients.length === 1 && page > 1) {
      setPage((current) => current - 1)
    }

    SweetAlert.success(
      "Cliente eliminado",
      "El cliente se eliminó correctamente.",
    )
  }

  return (
    <>
      <section aria-label="Listado de clientes" aria-busy={loading}>
        <HeaderView
          title="Clientes"
          subtitle="Consulta los clientes creados a partir de las ventas y revisa su información"
        >
          <ToolbarView
            query={query}
            onQueryChange={handleQueryChange}
            searchPlaceholder="Buscar por nombre, identificación o correo…"
            searchLabel="Buscar clientes"
          />
        </HeaderView>

        <div className="pt-6">
          <ClientsGrid
            clients={clients}
            loading={loading}
            error={error}
            onRetry={() => void refetch()}
            isFiltered={isFiltered}
            onClearFilters={clearFilters}
            onView={setViewingClient}
            onEdit={setEditingClient}
            onDelete={canDelete ? handleDelete : undefined}
            pagination={{
              currentPage,
              totalPages: safeTotalPages,
              onPageChange: setPage,
              firstItem,
              lastItem,
              total,
            }}
          />
        </div>
      </section>

      {viewingClient && (
        <ClientDetailsModal
          key={viewingClient.id}
          client={viewingClient}
          onClose={() => setViewingClient(null)}
        />
      )}

      {editingClient && (
        <ClientEditModal
          key={`edit-${editingClient.id}`}
          client={editingClient}
          onClose={() => setEditingClient(null)}
          onUpdate={handleUpdate}
          isLoading={isUpdating}
        />
      )}
    </>
  )
}
