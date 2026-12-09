import { cn } from "@/shared/lib/cn"
import type { Invitation } from "@/shared/types"

// Iniciales para el chip de persona ("Jose Silva" -> "JS")
function getPersonInitials(person: { firstName: string; lastName: string }) {
  return `${person.firstName.charAt(0)}${person.lastName.charAt(0)}`.toUpperCase()
}

// Chip con avatar de iniciales y nombre de la persona
export function PersonChip({
  person,
  tone = "accent",
}: {
  person?: Invitation["createdBy"] | null
  tone?: "accent" | "success"
}) {
  if (!person) {
    return <span className="text-md text-merlin-faint">—</span>
  }

  return (
    <span className="flex items-center justify-end gap-2">
      <span
        aria-hidden="true"
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold",
          tone === "success"
            ? "bg-merlin-success-soft text-merlin-success"
            : "bg-merlin-accent-soft text-merlin-accent",
        )}
      >
        {getPersonInitials(person)}
      </span>
      <span className="text-md font-medium text-merlin-ink">
        {person.firstName} {person.lastName}
      </span>
    </span>
  )
}
