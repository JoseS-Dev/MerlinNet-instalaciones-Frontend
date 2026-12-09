import { ChevronDown, Plus, Search } from "lucide-react"
import { INVITATION_STATUS_FILTERS } from "@/shared/config/common"

interface InvitationsToolbarProps {
  query: string
  status: string
  onQueryChange: (newQuery: string) => void
  onStatusChange: (newStatus: string) => void
  onCreateInvitation: () => void
}

export function InvitationsToolbar({
  query,
  status,
  onQueryChange,
  onStatusChange,
  onCreateInvitation,
}: InvitationsToolbarProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center xl:justify-end">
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
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Buscar invitaciones…"
          aria-label="Buscar invitaciones"
          maxLength={100}
          className="h-12 w-full rounded-merlin border border-merlin-line bg-merlin-surface
          pl-9 pr-3 text-base text-merlin-ink placeholder:text-merlin-faint
          transition-colors duration-200 focus:border-merlin-accent focus:outline-none
          focus:ring-2 focus:ring-merlin-accent/30"
        />
      </div>

      <div className="relative md:w-48">
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          aria-label="Filtrar por estado"
          className="h-12 w-full appearance-none rounded-merlin border border-merlin-line
          bg-merlin-surface pl-3 pr-9 text-base text-merlin-ink transition-colors
          duration-200 focus:border-merlin-accent focus:outline-none
          focus:ring-2 focus:ring-merlin-accent/30"
        >
          {INVITATION_STATUS_FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 size-4
          -translate-y-1/2 text-merlin-faint"
          strokeWidth={1.75}
        />
      </div>

      <button
        type="button"
        onClick={onCreateInvitation}
        className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2
        rounded-merlin bg-merlin-accent-2 px-5 font-semibold text-merlin-ink
        transition-colors duration-200 hover:bg-merlin-accent hover:text-merlin-surface
        focus-visible:outline-2 focus-visible:outline-offset-4
        focus-visible:outline-merlin-gold-bright"
      >
        Crear invitación
        <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
      </button>
    </div>
  )
}
