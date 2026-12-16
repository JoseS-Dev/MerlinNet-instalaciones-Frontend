import { Check } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { HeaderView } from "@/components/ui/HeaderView"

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
    <HeaderView
      title="Notificaciones Recibidas"
      subtitle={
        unreadCount > 0
          ? `${unreadCount} sin leer - aquí verás todo el historial de avisos de tu cuenta`
          : "Aquí verás todo el historial de avisos de tu cuenta"
      }
    >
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
    </HeaderView>
  )
}
