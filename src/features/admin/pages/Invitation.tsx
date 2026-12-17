import { useState } from "react"
import { Plus } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { Button } from "@/components/ui/Button"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { INVITATION_STATUS_FILTERS } from "@/shared/config/common"
import { InvitationsGrid } from "../components/Invitations/InvitationsGrid"
import { CreateInvitationModal } from "../components/Invitations/CreateInvitationModal"
import {
  useInvitationMutations,
  useInvitationsList,
} from "@/features/auth/hooks/auth/invitations/useInvitation"
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { InvitationStatus } from "@/shared/config/enum"
import type {
  CreateInvitation,
  CreateInvitationResponse,
  Invitation,
} from "@/shared/types"

// Registros por página: 2 columnas × 2 filas en escritorio
const INVITATIONS_LIMIT = 4

export function AdminInvitation() {
  const [isRevoking, setIsRevoking] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  // Código de la última invitación creada: la modal lo muestra como resultado
  const [createdInvitation, setCreatedInvitation] =
    useState<CreateInvitationResponse | null>(null)

  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("todos")
  const [page, setPage] = useState(1)
  // Evita disparar una petición por cada tecla
  const debouncedQuery = useDebouncedValue(query)

  const {
    invitations,
    total,
    totalPages,
    isPending: isListLoading,
    error,
    refetch,
  } = useInvitationsList({
    page,
    limit: INVITATIONS_LIMIT,
    status: status !== "todos" ? (status as InvitationStatus) : undefined,
    search: debouncedQuery.trim() || undefined,
  })
  const { createInvitation, changeInvitationStatus } = useInvitationMutations()

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * INVITATIONS_LIMIT + 1
  const lastItem = Math.min(currentPage * INVITATIONS_LIMIT, total)
  const isFiltered = query.trim() !== "" || status !== "todos"

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const clearFilters = () => {
    setQuery("")
    setStatus("todos")
    setPage(1)
  }

  // Abre la modal para generar un nuevo código de invitación
  const handleOpenCreate = () => {
    setCreatedInvitation(null)
    setIsCreateModalOpen(true)
  }

  const handleCloseCreate = () => {
    setIsCreateModalOpen(false)
    setCreatedInvitation(null)
  }

  // Genera el código de invitación y recarga el listado
  const handleCreate = async (data: CreateInvitation) => {
    setIsCreating(true)
    const response = await createInvitation(data)
    setIsCreating(false)

    if (!response.success || !response.data) {
      SweetAlert.error(
        "No se pudo crear la invitación",
        "Inténtalo de nuevo en unos segundos.",
      )
      return
    }

    // La modal cambia a la vista de resultado con el código generado
    setCreatedInvitation(response.data)
  }

  // Deja sin efecto un código pendiente (el backend valida la transición)
  const handleRevoke = async (invitation: Invitation) => {
    const confirmation = await SweetAlert.confirm(
      "Revocar invitación",
      `El código ••••${invitation.codePreview} dejará de poder utilizarse. ¿Deseas continuar?`,
      { confirmButtonText: "Sí, revocar" },
    )

    if (!confirmation.isConfirmed) return

    setIsRevoking(true)
    const response = await changeInvitationStatus(
      invitation.id,
      InvitationStatus.Revocada,
    )
    setIsRevoking(false)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo revocar la invitación",
        "Revisa que siga pendiente e inténtalo de nuevo.",
      )
      return
    }

    SweetAlert.success(
      "Invitación revocada",
      "El código ya no puede utilizarse para registrarse.",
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
            title="Invitaciones Registradas"
            subtitle={
              isFiltered
                ? `${total} ${total === 1 ? "invitación encontrada" : "invitaciones encontradas"}`
                : `${total} ${total === 1 ? "invitación en total" : "invitaciones en total"}`
            }
          >
            <ToolbarView
              query={query}
              onQueryChange={handleQueryChange}
              searchPlaceholder="Buscar invitaciones…"
              searchLabel="Buscar invitaciones"
              filter={{
                value: status,
                onChange: handleStatusChange,
                options: INVITATION_STATUS_FILTERS,
                ariaLabel: "Filtrar por estado",
              }}
              actions={
                <Button
                  size="lg"
                  onClick={handleOpenCreate}
                  className="shrink-0"
                  endIcon={
                    <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
                  }
                >
                  Crear invitación
                </Button>
              }
            />
          </HeaderView>

          <InvitationsGrid
            invitations={invitations}
            error={error}
            onRetry={() => void refetch()}
            isFiltered={isFiltered}
            onClearFilters={clearFilters}
            onRevoke={isRevoking ? undefined : handleRevoke}
            loading={isListLoading}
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
      </main>

      <CreateInvitationModal
        isOpen={isCreateModalOpen}
        onClose={handleCloseCreate}
        onCreate={handleCreate}
        isLoading={isCreating}
        createdInvitation={createdInvitation}
        onCreateAnother={() => setCreatedInvitation(null)}
      />
    </AdminLayout>
  )
}
