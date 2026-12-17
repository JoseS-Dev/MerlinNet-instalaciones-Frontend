import type { ReactNode } from "react"
import { ErrorState } from "@/components/ui/ErrorState"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { STATUS_OPTIONS } from "@/shared/config/common"
import type { InstallationStatus } from "@/shared/config/enum"
import type { Installation } from "@/shared/types"
import type { InstallationListSource } from "@/shared/hooks/useInstallationList"
import { InstallationsGrid } from "./InstallationsGrid"

type InstallationsSectionProps = {
  title: string
  subtitle?: string
  /** Estado y acciones del listado (ver `useInstallationList`). */
  source: InstallationListSource
  /** Oculta editar y eliminar en vistas de solo lectura. */
  canManage?: boolean
  onView?: (installation: Installation) => void
  onEdit?: (installation: Installation) => void
  onAdvanceStatus?: (installation: Installation) => void
  onDelete?: (installation: Installation) => void
  searchPlaceholder?: string
  searchLabel?: string
  /** Controles extra antes del buscador (p. ej. selector de cuadrilla). */
  headerExtra?: ReactNode
  /** Botón u otro control al final de la cabecera (p. ej. "Nueva Instalación"). */
  actions?: ReactNode
  /** Deshabilita buscador y filtro (útil sin cuadrilla seleccionada). */
  disabled?: boolean
  /** Sustituye la grilla cuando no hay datos que mostrar (p. ej. sin cuadrillas). */
  emptyContent?: ReactNode
  /** Fuerza el esqueleto de carga (p. ej. mientras cargan las cuadrillas). */
  loading?: boolean
  ariaLabel?: string
}

export function InstallationsSection({
  title,
  subtitle,
  source,
  canManage = true,
  onView,
  onEdit,
  onAdvanceStatus,
  onDelete,
  searchPlaceholder = "Buscar por cliente, dirección o cuadrilla…",
  searchLabel = "Buscar instalaciones",
  headerExtra,
  actions,
  disabled = false,
  emptyContent,
  loading,
  ariaLabel = "Listado de instalaciones",
}: InstallationsSectionProps) {
  const isLoading = loading ?? source.isListLoading

  return (
    <section aria-label={ariaLabel} aria-busy={isLoading}>
      <HeaderView title={title} subtitle={subtitle}>
        <ToolbarView
          extra={headerExtra}
          query={source.query}
          onQueryChange={source.setQuery}
          searchPlaceholder={searchPlaceholder}
          searchLabel={searchLabel}
          disabled={disabled}
          filter={{
            value: source.statusFilter,
            onChange: (value) =>
              source.setStatus(value as InstallationStatus | ""),
            options: STATUS_OPTIONS,
            ariaLabel: "Filtrar por estado",
            placeholder: "Todos los estados",
            disabled,
          }}
          actions={actions}
        />
      </HeaderView>

      <div className="pt-6">
        {isLoading ? (
          <div
            className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
            aria-hidden="true"
          >
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-merlin border border-merlin-line
                bg-merlin-surface/60"
              />
            ))}
          </div>
        ) : source.error ? (
          <ErrorState
            title="No pudimos cargar las instalaciones"
            description={source.error}
            onRetry={source.reload}
          />
        ) : emptyContent ? (
          emptyContent
        ) : (
          <InstallationsGrid
            installations={source.installations}
            isFiltered={source.isFiltered}
            onClearFilters={source.clearFilters}
            onView={onView}
            onEdit={onEdit}
            onAdvanceStatus={onAdvanceStatus ?? source.handleAdvanceStatus}
            onDelete={onDelete ?? source.handleDelete}
            canManage={canManage}
            pagination={source.pagination}
          />
        )}
      </div>
    </section>
  )
}
