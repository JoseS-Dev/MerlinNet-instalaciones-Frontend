import { InvitationsToolbar } from "./InvitationsToolbar"

interface Props {
  total: number
  isFiltered: boolean
  query: string
  status: string
  onQueryChange: (value: string) => void
  onStatusChange: (value: string) => void
  onCreateInvitation: () => void
}

export function InvitationsHeader({
  total,
  isFiltered,
  query,
  status,
  onQueryChange,
  onStatusChange,
  onCreateInvitation,
}: Props) {
  return (
    <article
      className="flex flex-col gap-6 border-b border-merlin-line pb-6
      xl:flex-row xl:items-end xl:justify-between xl:gap-10"
    >
      <div className="flex flex-col items-center gap-2 lg:items-start">
        <h2 className="text-center font-display text-2xl font-semibold text-merlin-ink md:text-3xl lg:text-left">
          Invitaciones Registradas
        </h2>
        <p className="text-center text-md text-merlin-muted lg:text-left">
          {isFiltered
            ? `${total} ${total === 1 ? "invitación encontrada" : "invitaciones encontradas"}`
            : `${total} ${total === 1 ? "invitación en total" : "invitaciones en total"}`}
        </p>
      </div>

      <InvitationsToolbar
        query={query}
        status={status}
        onQueryChange={onQueryChange}
        onStatusChange={onStatusChange}
        onCreateInvitation={onCreateInvitation}
      />
    </article>
  )
}
