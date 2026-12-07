import {
  Cable,
  Cctv,
  DoorOpen,
  Fingerprint,
  HardHat,
  LineChart,
  ListChecks,
  Network,
  Radio,
  ShieldCheck,
  Siren,
  Sun,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react"
import { INVITATION_CODE_LENGTH } from "@/shared/lib/function"

export const benefits = [
  {
    icon: ListChecks,
    title: "Registro en el momento",
    description:
      "Levanta la instalación en campo desde el móvil y queda asociada al equipo y a la obra, sin pasar por un Excel a fin de semana.",
  },
  {
    icon: LineChart,
    title: "Control centralizado",
    description:
      "Todo el avance vive en un solo panel. Puedes ver qué instalación está en curso, cuál está detenida y qué falta para cerrarla.",
  },
  {
    icon: ShieldCheck,
    title: "Trazabilidad de cada obra",
    description:
      "Cada instalación queda con responsable, fecha y evidencias. Cuando alguien pregunta por una obra, la respuesta está ahí.",
  },
]

export const teams = [
  {
    icon: Network,
    title: "Fibra óptica",
    name: "Cuadrilla Norte",
    description:
      "Tendido, fusión y medición de fibra en urbanizaciones y edificios, tramo por tramo.",
  },
  {
    icon: Cable,
    title: "Redes de datos",
    name: "Equipo Enlace",
    description:
      "Cableado estructurado, certificación de puntos y armado de racks para oficinas y naves.",
  },
  {
    icon: Cctv,
    title: "Videovigilancia",
    name: "Turno Vigía",
    description:
      "Montaje de cámaras, grabación configurada y pruebas de cobertura por sector.",
  },
  {
    icon: Zap,
    title: "Instalación eléctrica",
    name: "Brigada Volt",
    description:
      "Tableros, canalizaciones y puesta a tierra con checklist de seguridad en cada obra.",
  },
  {
    icon: Fingerprint,
    title: "Control de acceso",
    name: "Unidad Acceso",
    description:
      "Lectores, cerraduras y credenciales sincronizados con el registro de la instalación.",
  },
  {
    icon: Wrench,
    title: "Mantenimiento",
    name: "Ronda Técnica",
    description:
      "Visitas preventivas y correctivas con evidencia fotográfica y firma del cliente.",
  },
  {
    icon: Siren,
    title: "Alarmas",
    name: "Célula Alerta",
    description:
      "Sensores, sirenas y zonas configuradas para responder rápido ante cualquier evento.",
  },
  {
    icon: Wifi,
    title: "Redes inalámbricas",
    name: "Punto Wi-Fi",
    description:
      "Estudio de cobertura, access points y roaming estable en cada planta del edificio.",
  },
  {
    icon: DoorOpen,
    title: "Porteros y accesos",
    name: "Equipo Umbral",
    description:
      "Citófonos, porteros automáticos y control de visitas integrados al mismo panel.",
  },
  {
    icon: Sun,
    title: "Energía solar",
    name: "Cuadrilla Solar",
    description:
      "Paneles, inversores y monitoreo de generación con puesta en marcha documentada.",
  },
  {
    icon: Radio,
    title: "Telecomunicaciones",
    name: "Frente Radio",
    description:
      "Enlaces punto a punto y repetidoras alineadas para obra o planta industrial.",
  },
  {
    icon: HardHat,
    title: "Obra civil",
    name: "Frente Obra",
    description:
      "Zanjas, ductos y acometidas coordinadas con el equipo técnico antes de cablear.",
  },
]

export const quickGuides = [
  {
    title: "Registrar una instalación",
    description:
      "Crea la obra, asigna el equipo y guarda el registro desde el móvil.",
  },
  {
    title: "Adjuntar evidencias",
    description:
      "Fotos, firmas y observaciones quedan ligadas a la instalación.",
  },
  {
    title: "Cerrar la obra",
    description:
      "Revisa el checklist y confirma el cierre para verlo reflejado en el panel.",
  },
  {
    title: "Consultar el estado",
    description:
      "Identifica qué instalaciones están en curso, detenidas o listas para cerrar.",
  },
]

export const STEPS = [
  {
    id: "code",
    label: "Código",
    description: "Valida tu invitación",
  },
  {
    id: "data",
    label: "Tus datos",
    description: "Crea tu cuenta",
  },
];

/** Convierte los caracteres extraídos en las 8 posiciones fijas del código. */
export function toSlots(chars: string[]) {
  return Array.from(
    { length: INVITATION_CODE_LENGTH },
    (_, index) => chars[index] ?? "",
  );
}