import { useEffect, useState } from "react"
import { Plus, Search } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { useSubscriptions } from "../hooks/subscriptions/useSubscriptions"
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
  const {
    subscriptions,
    setSubscriptions,
    getAllSubscriptions,
    createSubscription,
    updateSubscription,
    deleteSubscription,
    total,
    totalPages,
  } = useSubscriptions()

  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  // Evita disparar una petición por cada tecla
  const debouncedQuery = useDebouncedValue(query)
  // Solo la carga inicial muestra el esqueleto; al paginar se conserva la grilla
  const [isListLoading, setIsListLoading] = useState(true)
  // Fuerza una recarga tras crear o eliminar
  const [reloadKey, setReloadKey] = useState(0)

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  // Las suscripciones se filtran y paginan en el servidor
  useEffect(() => {
    void getAllSubscriptions({
      page,
      limit: SUBSCRIPTIONS_LIMIT,
      search: debouncedQuery.trim() || undefined,
    }).finally(() => setIsListLoading(false))
  }, [getAllSubscriptions, page, debouncedQuery, reloadKey])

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
    setReloadKey((current) => current + 1)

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

    setSubscriptions((current) =>
      current.map((subscription) =>
        subscription.id === id
          ? { ...subscription, ...(response.data ?? data) }
          : subscription,
      ),
    )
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
    } else {
      setReloadKey((current) => current + 1)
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
          <article
            className="flex flex-col gap-6 border-b border-merlin-line pb-8
            xl:flex-row xl:items-end xl:justify-between xl:gap-10"
          >
            <div className="flex flex-col items-center gap-2 lg:items-start">
              <h2
                className="text-center font-display text-2xl font-semibold text-merlin-ink
                md:text-3xl lg:text-left"
              >
                Suscripciones de Clientes
              </h2>
              <p className="text-center text-md text-merlin-muted lg:text-left">
                Administra los planes de suscripción que se ofrecen a los
                clientes
              </p>
            </div>

            <div
              className="flex flex-col gap-3 md:flex-row md:items-center
              xl:justify-end"
            >
              <div className="relative md:w-72">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4
                  -translate-y-1/2 text-merlin-faint"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => handleQueryChange(event.target.value)}
                  placeholder="Buscar planes…"
                  aria-label="Buscar planes"
                  maxLength={100}
                  className="h-12 w-full rounded-merlin border border-merlin-line bg-merlin-surface
                  pl-9 pr-3 text-base text-merlin-ink placeholder:text-merlin-faint
                  transition-colors duration-200 focus:border-merlin-accent focus:outline-none
                  focus:ring-2 focus:ring-merlin-accent/30"
                />
              </div>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2
                rounded-merlin bg-merlin-accent-2 px-5 font-semibold text-merlin-ink
                transition-colors duration-200 hover:bg-merlin-accent hover:text-merlin-surface
                focus-visible:outline-2 focus-visible:outline-offset-4
                focus-visible:outline-merlin-gold-bright"
              >
                Agregar suscripción
                <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
              </button>
            </div>
          </article>

          <section
            aria-label="Listado de suscripciones"
            aria-busy={isListLoading}
          >
            <SubscriptionsGrid
              subscriptions={subscriptions}
              loading={isListLoading}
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
