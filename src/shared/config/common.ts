import { AtSign, Mail, MessageCircle, Ticket } from "lucide-react"
import {
  INSTAGRAM_URL,
  SUPPORT_EMAIL,
  SUPPORT_NUMBER,
  TICKETS_URL,
  WHATSAPP_URL,
} from "./constant"

const instagramHandle =
  INSTAGRAM_URL.replace(/\/+$/, "").split("/").pop() ?? "soymerlinnet"

export const INFO_COMPANY = [
  {
    icon: MessageCircle,
    label: "WhatsApp de soporte",
    value: SUPPORT_NUMBER,
    href: WHATSAPP_URL,
    external: true,
  },
  {
    icon: Mail,
    label: "Correo de soporte",
    value: SUPPORT_EMAIL,
    href: `mailto:${SUPPORT_EMAIL}`,
    external: false,
  },
  {
    icon: AtSign,
    label: "Instagram",
    value: `@${instagramHandle}`,
    href: INSTAGRAM_URL,
    external: true,
  },
  {
    icon: Ticket,
    label: "Mesa de ayuda",
    value: "Abrir un ticket",
    href: TICKETS_URL,
    external: true,
  },
]
