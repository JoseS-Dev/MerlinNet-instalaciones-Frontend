import { BellRing, Info, TriangleAlert } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { NotificationType } from "./enum"

// Apariencia de cada tipo de notificación: etiqueta, icono y colores
export const NOTIFICATION_STYLES: Record<
  NotificationType,
  { label: string; icon: LucideIcon; badge: string }
> = {
  [NotificationType.Informativa]: {
    label: "Información",
    icon: Info,
    badge: "bg-merlin-accent-soft text-merlin-accent",
  },
  [NotificationType.Alerta]: {
    label: "Alerta",
    icon: TriangleAlert,
    badge: "bg-merlin-gold-soft text-merlin-gold-text",
  },
  [NotificationType.Recordatorio]: {
    label: "Recordatorio",
    icon: BellRing,
    badge: "bg-merlin-surface-alt text-merlin-ink-2",
  },
}
