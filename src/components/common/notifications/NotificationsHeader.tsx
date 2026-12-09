import { Check } from "lucide-react"
import { Button } from "@/components/ui/Button"

type NotificationsHeaderProps = {
  unreadCount: number
  onMarkAllAsRead: () => void
  /** `true` mientras se marcan todas como leídas. */
  isLoading?: boolean
}

// Cabecera de la vista de notificaciones
export function NotificationsHeader({
  unreadCount,
  onMarkAllAsRead,
  isLoading = false,
}: NotificationsHeaderProps) {
  return (
    <article
      className="flex flex-col gap-6 border-b border-merlin-line pb-6
      xl:flex-row xl:items-end xl:justify-between"
    >
      <div className="flex flex-col gap-2 items-center lg:items-start">
        <h2 className="font-display text-2xl font-semibold text-merlin-ink
        md:text-3xl text-center lg:text-left">
          Notificaciones Recibidas
        </h2>

        <p className="text-md text-merlin-muted text-center lg:text-left">
          {unreadCount > 0
            ? `${unreadCount} sin leer - aquí verás todo el historial de avisos de tu cuenta`
            : "Aquí verás todo el historial de avisos de tu cuenta"}
        </p>
      </div>

      <Button
        size="lg"
        onClick={onMarkAllAsRead}
        disabled={unreadCount === 0 || isLoading}
        isLoading={isLoading}
        loadingLabel="Marcando…"
        className="shrink-0"
        startIcon={
          <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
        }
      >
        Marcar todas como leídas
      </Button>
    </article>
  )
}
