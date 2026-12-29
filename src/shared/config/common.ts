import { AtSign, Mail, MessageCircle, Ticket } from "lucide-react"
import {
  INSTAGRAM_URL,
  SUPPORT_EMAIL,
  SUPPORT_NUMBER,
  TICKETS_URL,
  WHATSAPP_URL,
} from "./constant"
import { UserRole, InvitationStatus, InstallationStatus, InstallationType, SaleStatus } from "./enum"
import type { BadgeVariant } from "@/components/ui/Badge"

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

// Lista de Roles en la plataforma (roles que pueden gestionarse desde el panel)
export const ROLES = [
  { value: UserRole.Tecnico, label: "Técnico" },
  { value: UserRole.Vendedor, label: "Vendedor" },
]

export const ROLE_LABEL: Record<UserRole, string> = {
  [UserRole.Administrador]: "Administrador",
  [UserRole.Tecnico]: "Técnico",
  [UserRole.Vendedor]: "Vendedor",
}

// Unidades de medida disponibles para los materiales
export const UNIT_OPTIONS = [
  { value: "unidad", label: "Unidad" },
  { value: "metros", label: "Metros" },
  { value: "litro", label: "Litro" },
  { value: "kilogramo", label: "Kilogramo" },
  { value: "rollo", label: "Rollo" },
  { value: "par", label: "Par" },
  { value: "caja", label: "Caja" },
]

// Sección visible sobre el menú; resume el área del usuario
export const ROLE_SECTION: Record<UserRole, string> = {
  [UserRole.Administrador]: "Administración",
  [UserRole.Tecnico]: "Operaciones",
  [UserRole.Vendedor]: "Ventas",
}

// Filtros para el listado de invitaciones
export const INVITATION_STATUS_FILTERS = [
  { value: "todos", label: "Todos los estados" },
  { value: InvitationStatus.Pendiente, label: "Pendiente" },
  { value: InvitationStatus.Usada, label: "Usada" },
  { value: InvitationStatus.Expirada, label: "Expirada" },
  { value: InvitationStatus.Revocada, label: "Revocada" },
]

// Variante visual del estado de la invitación
export const INVITATION_STATUS_VARIANTS: Record<InvitationStatus, BadgeVariant> = {
  [InvitationStatus.Pendiente]: "gold",
  [InvitationStatus.Usada]: "success",
  [InvitationStatus.Expirada]: "neutral",
  [InvitationStatus.Revocada]: "danger",
}

// Color del punto del estado
export const INVITATION_STATUS_DOT: Record<InvitationStatus, string> = {
  [InvitationStatus.Pendiente]: "bg-merlin-gold",
  [InvitationStatus.Usada]: "bg-merlin-success",
  [InvitationStatus.Expirada]: "bg-merlin-faint",
  [InvitationStatus.Revocada]: "bg-merlin-danger",
}


export const INSTALLATION_TYPE_LABELS: Record<InstallationType, string> = {
  [InstallationType.Residencial]: "Residencial",
  [InstallationType.Juridica]: "Jurídica",
}

// Etiquetas legibles del estado de una instalación
export const INSTALLATION_STATUS_LABELS: Record<InstallationStatus, string> = {
  [InstallationStatus.Instalada]: "Instalada",
  [InstallationStatus.Pendiente]: "Pendiente",
  [InstallationStatus.Cancelada]: "Cancelada",
}

// Variante visual del estado de la instalación
export const INSTALLATION_STATUS_VARIANTS: Record<InstallationStatus, BadgeVariant> = {
  [InstallationStatus.Instalada]: "success",
  [InstallationStatus.Pendiente]: "gold",
  [InstallationStatus.Cancelada]: "danger",
}

// Color del punto y de la franja superior según el estado
export const INSTALLATION_STATUS_DOT: Record<InstallationStatus, string> = {
  [InstallationStatus.Instalada]: "bg-merlin-success",
  [InstallationStatus.Pendiente]: "bg-merlin-gold",
  [InstallationStatus.Cancelada]: "bg-merlin-danger",
}

export const INSTALLATION_STATUS_BAR: Record<InstallationStatus, string> = {
  [InstallationStatus.Instalada]: "bg-merlin-success",
  [InstallationStatus.Pendiente]: "bg-linear-to-r from-merlin-gold to-merlin-gold-bright",
  [InstallationStatus.Cancelada]: "bg-merlin-danger",
}

// Opciones del filtro por estado
export const STATUS_OPTIONS: { value: InstallationStatus; label: string }[] = [
  { value: InstallationStatus.Instalada, label: "Instaladas" },
  { value: InstallationStatus.Pendiente, label: "Pendientes" },
  { value: InstallationStatus.Cancelada, label: "Canceladas" },
]

// Orden del ciclo de vida para el avance rápido desde la carta.
// Cada salto es una transición válida en el backend y `Cancelada` es terminal.
export const INSTALLATION_STATUS_ORDER: InstallationStatus[] = [
  InstallationStatus.Pendiente,
  InstallationStatus.Instalada,
  InstallationStatus.Cancelada,
]

/** Siguiente estado de una instalación, o `null` si ya está en el estado final. */
export function getNextInstallationStatus(
  status: InstallationStatus,
): InstallationStatus | null {
  const index = INSTALLATION_STATUS_ORDER.indexOf(status)
  if (index < 0 || index >= INSTALLATION_STATUS_ORDER.length - 1) return null
  return INSTALLATION_STATUS_ORDER[index + 1]
}

// Etiquetas legibles del estado de una venta
export const SALE_STATUS_LABELS: Record<SaleStatus, string> = {
  [SaleStatus.Oportunidad]: "Oportunidad",
  [SaleStatus.Activo]: "Activo",
  [SaleStatus.Anulado]: "Anulado",
}

// Variante visual del estado de la venta
export const SALE_STATUS_VARIANTS: Record<SaleStatus, BadgeVariant> = {
  [SaleStatus.Oportunidad]: "gold",
  [SaleStatus.Activo]: "success",
  [SaleStatus.Anulado]: "danger",
}

// Color del punto y de la franja superior según el estado
export const SALE_STATUS_DOT: Record<SaleStatus, string> = {
  [SaleStatus.Oportunidad]: "bg-merlin-gold",
  [SaleStatus.Activo]: "bg-merlin-success",
  [SaleStatus.Anulado]: "bg-merlin-danger",
}

export const SALE_STATUS_BAR: Record<SaleStatus, string> = {
  [SaleStatus.Oportunidad]:
    "bg-linear-to-r from-merlin-gold to-merlin-gold-bright",
  [SaleStatus.Activo]: "bg-merlin-success",
  [SaleStatus.Anulado]: "bg-merlin-danger",
}

// Opciones del filtro por estado de venta
export const SALE_STATUS_OPTIONS: { value: SaleStatus; label: string }[] = [
  { value: SaleStatus.Oportunidad, label: "Oportunidad" },
  { value: SaleStatus.Activo, label: "Activo" },
  { value: SaleStatus.Anulado, label: "Anulado" },
]

// Transiciones válidas del estado de una venta (las valida el backend)
export const SALE_STATUS_TRANSITIONS: Record<SaleStatus, SaleStatus[]> = {
  [SaleStatus.Oportunidad]: [SaleStatus.Activo, SaleStatus.Anulado],
  [SaleStatus.Activo]: [SaleStatus.Anulado],
  [SaleStatus.Anulado]: [],
}

// Orden del ciclo de vida para el avance rápido desde la carta.
// Cada salto es una transición válida en el backend y `Anulado` es terminal.
export const SALE_STATUS_ORDER: SaleStatus[] = [
  SaleStatus.Oportunidad,
  SaleStatus.Activo,
  SaleStatus.Anulado,
]

/** Siguiente estado de una venta, o `null` si ya está en el estado final. */
export function getNextSaleStatus(status: SaleStatus): SaleStatus | null {
  const index = SALE_STATUS_ORDER.indexOf(status)
  if (index < 0 || index >= SALE_STATUS_ORDER.length - 1) return null
  return SALE_STATUS_ORDER[index + 1]
}

export const MONTHS = [
  { value: "1", label: "Enero" },
  { value: "2", label: "Febrero" },
  { value: "3", label: "Marzo" },
  { value: "4", label: "Abril" },
  { value: "5", label: "Mayo" },
  { value: "6", label: "Junio" },
  { value: "7", label: "Julio" },
  { value: "8", label: "Agosto" },
  { value: "9", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
]

export const CURRENT_YEAR = new Date().getFullYear()
// Ventana de 5 años: el actual y los cuatro anteriores
export const YEARS = Array.from({ length: 5 }, (_, index) => ({
  value: String(CURRENT_YEAR - index),
  label: String(CURRENT_YEAR - index),
}))

export type QueryParamValue = string | number | boolean | null | undefined | Array<string | number | boolean>

export function buildQuery(params?: object): string {
  if (!params) return ""

  const queryParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if(value === null || value === undefined || value === '') continue
    if (Array.isArray(value)) {
      for(const item of value) {
        queryParams.append(key, String(item))
      }
      continue
    }

    queryParams.append(key, String(value))
  }

  const serialized = queryParams.toString()
  return serialized ? `?${serialized}` : ""
}