import { useState } from "react"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { useNotificationsContext } from "@/app/providers/NotificationProvider"
import { useNotificationsPagination } from "@/shared/hooks/useNotificationPagination"
import { NotificationsHeader } from "./NotificationsHeader"
import { NotificationsList } from "./NotificationsList"

// Registros por página (la lista ya está cargada en el contexto global)
const NOTIFICATIONS_PAGE_SIZE = 5

/**
 * Vista de notificaciones compartida por los paneles. Se apoya en el contexto
 * global para que el contador del header y la lista siempre estén sincronizados.
 */
export function NotificationsView() {
  const {
    notifications,
    isLoading,
    error,
    refresh,
    unreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotificationsContext()

  const [isMarkingAll, setIsMarkingAll] = useState(false)

  const { page, setPage, totalPages, visibleItems, firstItem, lastItem } =
    useNotificationsPagination(notifications, NOTIFICATIONS_PAGE_SIZE)

  // Solo la carga inicial muestra el esqueleto; las mutaciones no vacían la lista
  const showSkeleton = isLoading && notifications.length === 0

  const handleMarkAllAsRead = async () => {
    setIsMarkingAll(true)
    const success = await markAllAsRead()
    setIsMarkingAll(false)

    if (!success) {
      SweetAlert.error(
        "No se pudieron marcar las notificaciones",
        "Inténtalo de nuevo en unos segundos.",
      )
      return
    }

    SweetAlert.success(
      "Notificaciones marcadas como leídas",
      "Todas tus notificaciones han sido marcadas como leídas.",
    )
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
      <NotificationsHeader
        unreadCount={unreadCount}
        onMarkAllAsRead={handleMarkAllAsRead}
        isLoading={isMarkingAll}
      />

      <NotificationsList
        notifications={visibleItems}
        total={notifications.length}
        onMarkAsRead={markAsRead}
        loading={showSkeleton}
        error={error}
        onRetry={() => void refresh()}
        pagination={{
          currentPage: page,
          totalPages,
          onPageChange: setPage,
          firstItem,
          lastItem,
        }}
      />
    </div>
  )
}
