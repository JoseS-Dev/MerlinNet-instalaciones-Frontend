import { AlertTriangle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"

type DangerZoneProps = {
  onDelete: () => void
  isLoading?: boolean
}

// Acción irreversible para eliminar la cuenta del usuario
export function DangerZone({ onDelete, isLoading = false }: DangerZoneProps) {
  return (
    <Card
      as="section"
      className="flex flex-col gap-3 border-merlin-danger/30 bg-merlin-danger-soft p-5"
    >
      <div className="flex items-center gap-2 text-merlin-danger">
        <AlertTriangle
          aria-hidden="true"
          className="size-4 shrink-0"
          strokeWidth={2}
        />

        <h2 className="font-display text-base font-semibold">Zona de riesgo</h2>
      </div>

      <p className="text-sm leading-relaxed text-merlin-muted">
        Al eliminar tu cuenta perderás el acceso al panel y a tu historial de
        instalaciones. Esta acción no se puede deshacer.
      </p>

      <Button
        type="button"
        variant="danger"
        fullWidth
        isLoading={isLoading}
        loadingLabel="Eliminando…"
        onClick={onDelete}
        startIcon={
          <Trash2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        }
      >
        Eliminar cuenta
      </Button>
    </Card>
  )
}
