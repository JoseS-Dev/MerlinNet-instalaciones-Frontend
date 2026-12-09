import { Check, CheckCheck } from "lucide-react"
import { IconButton } from "@/components/ui/IconButton"
import { cn } from "@/shared/lib/cn"
import { NOTIFICATION_STYLES } from "@/shared/config/styles"
import { NotificationType } from "@/shared/config/enum"
import { formatFullDate } from "@/shared/lib/function"
import type { Notification } from "@/shared/types"

type NotificationCardProps = {
  notification: Notification
  onMarkAsRead: (id: number) => void
}

// Carta de una notificación del usuario
export function NotificationCard({
  notification,
  onMarkAsRead,
}: NotificationCardProps) {
  const styles =
    NOTIFICATION_STYLES[notification.typeNotification] ??
    NOTIFICATION_STYLES[NotificationType.Informativa]
  const Icon = styles.icon
  const { isRead } = notification

  return (
    <article
      className={cn(
        "flex items-start gap-3 rounded-merlin border bg-merlin-surface p-4",
        "transition-colors duration-200 sm:gap-5 sm:p-5",
        isRead
          ? "border-merlin-line opacity-60"
          : "border-merlin-accent/40 shadow-merlin-sm",
      )}
    >
      <span
        className={cn(
          "relative grid size-10 shrink-0 place-items-center rounded-merlin sm:size-12",
          styles.badge,
        )}
      >
        <Icon aria-hidden="true" className="size-5 sm:size-6" strokeWidth={1.75} />

        {!isRead && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full
            bg-merlin-accent-2 ring-2 ring-merlin-surface"
          />
        )}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-display text-base font-semibold text-merlin-ink">
            {notification.titleNotification}
          </h3>

          <span className="hidden text-sm text-merlin-muted sm:inline">
            {styles.label}
          </span>

          <span className="text-sm text-merlin-faint">
            {formatFullDate(notification.createdAt)}
          </span>
        </div>

        <p className="line-clamp-3 text-base leading-relaxed text-merlin-ink">
          {notification.messageNotification || "Sin descripción adicional."}
        </p>
      </div>

      <IconButton
        label={isRead ? "Notificación leída" : "Marcar como leída"}
        variant={isRead ? "ghost" : "outline"}
        onClick={() => onMarkAsRead(notification.id)}
        disabled={isRead}
        className="h-12 w-12 sm:h-9 sm:w-9"
      >
        {isRead ? (
          <CheckCheck aria-hidden="true" className="size-5" strokeWidth={1.75} />
        ) : (
          <Check aria-hidden="true" className="size-5" strokeWidth={1.75} />
        )}
      </IconButton>
    </article>
  )
}
