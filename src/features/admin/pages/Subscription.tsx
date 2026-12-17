import { useState } from "react"
import { Plus } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { Button } from "@/components/ui/Button"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import {
  useSubscriptionMutations,
  useSubscriptionsList,
} from "../hooks/subscriptions/useSubscriptions"
import { SubscriptionsGrid } from "../components/subscriptions/SubscriptionsGrid"
import { CreateSubscriptionModal } from "../components/subscriptions/CreateSubscriptionModal"
import { UpdateSubscriptionModal } from "../components/subscriptions/UpdateSubscriptionModal"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type {
  CreateSubscriptionDto,
  Subscription,
  UpdateSubscriptionDto,
} from "@/shared/types"

// Registros por página: 3 columnas × 2 filas visibles en escritorio
const SUBSCRIPTIONS_LIMIT = 6

export function AdminSubscription() {
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  // Evita disparar una petición por cada tecla
  const debouncedQuery = useDebouncedValue(query)

  const {
    subscriptions,
    total,
    totalPages,
    isPending: isListLoading,
    error,
    refetch,
  } = useSubscriptionsList({
    page,
    limit: SUBSCRIPTIONS_LIMIT,
    search: debouncedQuery.trim() || undefined,
  })
  const { createSubscription, updateSubscription, deleteSubscription } =
    useSubscriptionMutations()

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * SUBSCRIPTIONS_LIMIT + 1
  const lastItem = Math.min(currentPage * SUBSCRIPTIONS_LIMIT, total)
  const isFiltered = query.trim() !== ""

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const clearFilters = () => {
    setQuery("")
    setPage(1)
  }

  // Crea el plan y recarga la primera página para que aparezca el registro nuevo
  const handleCreate = async (data: CreateSubscriptionDto) => {
    setIsCreating(true)
    const response = await createSubscription(data)
    setIsCreating(false)

    if (!response.success) {
      SweetAlert.error(
        "Error al crear",
        "No pudimos crear la suscripción. Inténtalo de nuevo.",
      )
      return
    }

    setIsCreateModalOpen(false)
    setPage(1)

    SweetAlert.success(
      "Suscripción creada",
      "La suscripción ha sido creada correctamente.",
    )
  }

  // Actualiza el plan y refleja los cambios en la lista sin recargar
  const handleUpdate = async (id: number, data: UpdateSubscriptionDto) => {
    setIsUpdating(true)
    const response = await updateSubscription(id, data)
    setIsUpdating(false)

    if (!response.success) {
      SweetAlert.error(
        "Error al actualizar",
        "No pudimos actualizar la suscripción. Inténtalo de nuevo.",
      )
      return
    }

    setSelectedSubscription(null)

    SweetAlert.success(
      "Suscripción actualizada",
      "La suscripción ha sido actualizada correctamente.",
    )
  }

  // Elimina el plan (soft delete en el backend)
  const handleDelete = async (id: number) => {
    const confirmation = await SweetAlert.confirm(
      "Eliminar suscripción",
      "¿Estás seguro de que deseas eliminar esta suscripción? Esta acción no se puede deshacer.",
      { confirmButtonText: "Sí, eliminar" },
    )

    if (!confirmation.isConfirmed) return

    const response = await deleteSubscription(id)

    if (!response.success) {
      SweetAlert.error(
        "Error al eliminar",
        "No pudimos eliminar la suscripción. Inténtalo de nuevo.",
      )
      return
    }

    // Si era el único registro de la página, retrocedo para no quedar en una página vacía
    if (subscriptions.length === 1 && page > 1) {
      setPage((current) => current - 1)
    }

    SweetAlert.success(
      "Suscripción eliminada",
      "La suscripción ha sido eliminada correctamente.",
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
            title="Suscripciones de Clientes"
            subtitle="Administra los planes de suscripción que se ofrecen a los clientes"
          >
            <ToolbarView
              query={query}
              onQueryChange={handleQueryChange}
              searchPlaceholder="Buscar planes…"
              searchLabel="Buscar planes"
              actions={
                <Button
                  size="lg"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="shrink-0"
                  endIcon={
                    <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
                  }
                >
                  Agregar suscripción
                </Button>
              }
            />
          </HeaderView>

          <section
            aria-label="Listado de suscripciones"
            aria-busy={isListLoading}
          >
            <SubscriptionsGrid
              subscriptions={subscriptions}
              loading={isListLoading}
              error={error}
              onRetry={() => void refetch()}
              isFiltered={isFiltered}
              onClearFilters={clearFilters}
              onEdit={setSelectedSubscription}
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

        {/* Se montan al abrir para que el formulario empiece con valores limpios */}
        {isCreateModalOpen && (
          <CreateSubscriptionModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            onCreate={handleCreate}
            isLoading={isCreating}
          />
        )}

        {selectedSubscription && (
          <UpdateSubscriptionModal
            key={selectedSubscription.id}
            isOpen={selectedSubscription !== null}
            onClose={() => setSelectedSubscription(null)}
            onUpdate={handleUpdate}
            isLoading={isUpdating}
            subscription={selectedSubscription}
          />
        )}
      </main>
    </AdminLayout>
  )
}
