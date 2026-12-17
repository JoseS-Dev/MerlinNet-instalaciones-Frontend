import { BellOff } from "lucide-react"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { Pagination } from "@/components/ui/Pagination"
import { NotificationCard } from "./NotificationCard"
import type { Notification } from "@/shared/types"

type NotificationsListProps = {
  notifications: Notification[]
  total: number
  onMarkAsRead: (id: number) => void
  loading?: boolean
  /** Mensaje de error de la petición; tiene prioridad sobre el estado vacío. */
  error?: string | null
  /** Vuelve a solicitar las notificaciones al servidor. */
  onRetry?: () => void
  pagination: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    firstItem: number
    lastItem: number
  }
}

// Cantidad de esqueletos: coincide con los registros por página
const SKELETON_ITEMS = [0, 1, 2, 3, 4]

export function NotificationsList({
  notifications,
  total,
  onMarkAsRead,
  loading = false,
  error,
  onRetry,
  pagination,
}: NotificationsListProps) {
  return (
    <section aria-label="Listado de notificaciones" aria-busy={loading}>
      {loading ? (
        <div className="flex flex-col gap-3" aria-hidden="true">
          {SKELETON_ITEMS.map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-merlin border border-merlin-line
              bg-merlin-surface/60"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="No pudimos cargar las notificaciones"
          description={error}
          onRetry={onRetry}
        />
      ) : notifications.length > 0 ? (
        <div className="flex flex-col gap-3">
          {notifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkAsRead={onMarkAsRead}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BellOff className="size-12" strokeWidth={1.5} />}
          title="No tienes notificaciones"
          description="Aquí aparecerán los avisos de tu cuenta."
        />
      )}

      {!loading && !error && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={pagination.onPageChange}
          label="Paginación de notificaciones"
          summary={`Mostrando ${pagination.firstItem}–${pagination.lastItem} de ${total} notificaciones`}
        />
      )}
    </section>
  )
}
