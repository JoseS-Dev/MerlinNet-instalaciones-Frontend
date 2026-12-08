import { AtSign, Mail, MessageCircle, Ticket } from "lucide-react"
import {
  INSTAGRAM_URL,
  SUPPORT_EMAIL,
  SUPPORT_NUMBER,
  TICKETS_URL,
  WHATSAPP_URL,
} from "./constant"
import { UserRole } from "./enum"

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

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

// Método del mailer que se usa para guardar la contraseña nueva
export type PasswordFormMethod =
    | "sendResetPasswordEmail"
    | "sendSetPasswordEmail";

export type PasswordFormOptions = {
    /** Método del hook de correo que guarda la contraseña nueva. */
    method: PasswordFormMethod;
    /** Mensaje que se muestra cuando el enlace no trae email ni token. */
    invalidLinkMessage: string;
    /** Mensaje que se muestra si el envío falla sin detalle del servidor. */
    submitErrorMessage: string;
    minLength?: number;
    maxLength?: number;
};

// Texto que describe el nivel de fuerza actual
export const strengthLabels: Record<PasswordStrength, string> = {
    0: "",
    1: "Contraseña débil",
    2: "Contraseña aceptable",
    3: "Contraseña segura",
    4: "Contraseña robusta",
};

// Color de las barras conforme al nivel de fuerza
export const strengthBarColors: Record<Exclude<PasswordStrength, 0>, string> = {
    1: "bg-merlin-danger",
    2: "bg-merlin-gold",
    3: "bg-merlin-accent-2",
    4: "bg-merlin-success",
};

export const ROLE_LABEL: Record<UserRole, string> = {
  [UserRole.Administrador]: "Administrador",
  [UserRole.Usuario]: "Técnico",
}

// Sección visible sobre el menú; resume el área del usuario
export const ROLE_SECTION: Record<UserRole, string> = {
  [UserRole.Administrador]: "Administración",
  [UserRole.Usuario]: "Operaciones",
}

