import { Inbox } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { Pagination } from "@/components/ui/Pagination"
import { InvitationCard } from "./InvitationCard"
import type { Invitation } from "@/shared/types"

type InvitationsGridProps = {
  invitations: Invitation[]
  isFiltered: boolean
  onClearFilters: () => void
  onRevoke?: (invitation: Invitation) => void
  loading?: boolean
  pagination: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    firstItem: number
    lastItem: number
    total: number
  }
}

export function InvitationsGrid({
  invitations,
  isFiltered,
  onClearFilters,
  onRevoke,
  loading = false,
  pagination,
}: InvitationsGridProps) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-64 animate-pulse rounded-merlin border border-merlin-line
            bg-merlin-surface/60"
          />
        ))}
      </div>
    )
  }

  if (invitations.length === 0) {
    return (
      <EmptyState
        icon={<Inbox className="size-12" strokeWidth={1.5} />}
        title="No encontramos invitaciones"
        description="Prueba con otro estado o crea una nueva invitación para el equipo."
        action={
          isFiltered ? (
            <Button
              variant="secondary"
              onClick={onClearFilters}
              className="rounded-pill"
            >
              Limpiar filtros
            </Button>
          ) : undefined
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        {invitations.map((invitation) => (
          <InvitationCard
            key={invitation.id}
            invitation={invitation}
            onRevoke={onRevoke}
          />
        ))}
      </div>

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={pagination.onPageChange}
        label="Paginación de invitaciones"
        summary={`Mostrando ${pagination.firstItem}–${pagination.lastItem} de ${pagination.total} invitaciones`}
      />
    </div>
  )
}
