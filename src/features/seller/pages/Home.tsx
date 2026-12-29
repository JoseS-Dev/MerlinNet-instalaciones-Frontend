import { useState } from "react"
import { Link } from "react-router-dom"
import { BadgeCheck, Plus, ShoppingCart } from "lucide-react"
import { SellerLayout } from "@/app/layouts/GeneralLayout"
import { useAuth } from "@/app/providers/AuthProvider"
import { ErrorState } from "@/components/ui/ErrorState"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { Select } from "@/components/ui/Select"
import { MetricStat } from "@/components/common/metrics/MetricStat"
import { MetricsPanel } from "@/components/common/metrics/MetricsPanel"
import { RecentSales } from "@/features/seller/components/sales/RecentSales"
import { SaleDetailsModal } from "@/features/seller/components/sales/SaleDetailsModal"
import { SalesStatusRing } from "@/features/seller/components/sales/SalesStatusRing"
import { useMetricsSeller } from "@/shared/hooks/useMetric"
import { MONTHS, YEARS } from "@/shared/config/common"
import { SaleStatus } from "@/shared/config/enum"
import { buttonVariants } from "@/shared/ui/buttonVariants"
import type { Sale } from "@/shared/types"

export function SellerHome() {
  const { user } = useAuth()
  const sellerId = user?.id

  const [month, setMonth] = useState("")
  const [year, setYear] = useState("")
  const [viewingSale, setViewingSale] = useState<Sale | null>(null)

  const {
    metricsSeller,
    loading: isLoading,
    error,
    refetch,
  } = useMetricsSeller(
    sellerId ?? 0,
    {
      month: month ? Number(month) : undefined,
      year: year ? Number(year) : undefined,
    },
    Boolean(sellerId),
  )

  // Ventas del periodo (el backend las devuelve de la más reciente a la más antigua)
  const sales = metricsSeller?.newSales ?? []
  const totalSales = metricsSeller?.totalSales ?? 0

  const activeSales = sales.filter(
    (sale) => sale.status === SaleStatus.Activo,
  ).length
  const opportunitySales = sales.filter(
    (sale) => sale.status === SaleStatus.Oportunidad,
  ).length
  const annulledSales = sales.filter(
    (sale) => sale.status === SaleStatus.Anulado,
  ).length

  const hasFilter = month !== "" || year !== ""
  const periodLabel = hasFilter
    ? "en el periodo seleccionado"
    : "en todos los periodos"

  const clearFilters = () => {
    setMonth("")
    setYear("")
  }

  return (
    <SellerLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <HeaderView
            title="Panel de ventas y actividad"
            subtitle="Resumen de sus ventas y de la actividad registrada en el periodo"
          >
            <ToolbarView
              extra={
                <>
                  <div className="md:w-62">
                    <Select
                      aria-label="Filtrar por mes"
                      value={month}
                      onChange={(event) => setMonth(event.target.value)}
                      placeholder="Todos los meses"
                      options={MONTHS}
                      className="bg-merlin-surface"
                    />
                  </div>

                  <div className="md:w-62">
                    <Select
                      aria-label="Filtrar por año"
                      value={year}
                      onChange={(event) => setYear(event.target.value)}
                      placeholder="Todos los años"
                      options={YEARS}
                      className="bg-merlin-surface"
                    />
                  </div>
                </>
              }
              actions={
                <>
                  <Link
                    to="/seller/ventas/nueva"
                    className={buttonVariants({ size: "lg" })}
                  >
                    Nueva Venta
                    <Plus className="size-4" strokeWidth={2} />
                  </Link>

                  {hasFilter && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="h-12 shrink-0 cursor-pointer rounded-merlin border
                      border-merlin-line bg-merlin-surface px-4 text-sm font-medium
                      text-merlin-ink transition-colors duration-200 hover:border-merlin-accent
                      hover:text-merlin-accent focus-visible:outline-2 focus-visible:outline-offset-2
                      focus-visible:outline-merlin-accent"
                    >
                      Quitar filtro
                    </button>
                  )}
                </>
              }
            />
          </HeaderView>

          {isLoading && !metricsSeller ? (
            <div className="flex flex-col gap-6" aria-busy="true">
              <div className="grid gap-4 xl:grid-cols-2 xl:gap-5">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className="h-44 animate-pulse rounded-merlin border border-merlin-line bg-merlin-surface/60"
                  />
                ))}
              </div>
              <div className="grid gap-6 2xl:grid-cols-2">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className="h-80 animate-pulse rounded-merlin border border-merlin-line bg-merlin-surface/60"
                  />
                ))}
              </div>
            </div>
          ) : error && !metricsSeller ? (
            <ErrorState
              title="No pudimos cargar el panel"
              description={error}
              onRetry={() => void refetch()}
            />
          ) : (
            <>
              <section
                aria-label="Indicadores del periodo"
                className="grid gap-4 xl:grid-cols-2 xl:gap-5"
              >
                <MetricStat
                  label="Ventas del periodo"
                  value={totalSales}
                  icon={ShoppingCart}
                  hint={`${totalSales} ${totalSales === 1 ? "venta registrada" : "ventas registradas"} ${periodLabel}`}
                />

                <MetricStat
                  label="Ventas activas"
                  value={activeSales}
                  icon={BadgeCheck}
                  progress={totalSales > 0 ? (activeSales / totalSales) * 100 : 0}
                  hint={`${opportunitySales} en oportunidad y ${annulledSales} anuladas`}
                />
              </section>

              <section className="grid gap-6 2xl:grid-cols-2">
                <MetricsPanel
                  title="Estado de las ventas"
                  description="Reparto de las ventas del periodo según su estado"
                  action={
                    <span className="inline-flex items-center gap-1.5 rounded-pill border border-merlin-line bg-merlin-bg px-3 py-1 text-sm text-merlin-muted">
                      <ShoppingCart className="size-3.5" strokeWidth={1.75} />
                      {totalSales} ventas
                    </span>
                  }
                >
                  <SalesStatusRing
                    active={activeSales}
                    opportunity={opportunitySales}
                    annulled={annulledSales}
                  />
                </MetricsPanel>

                <RecentSales sales={sales} onView={setViewingSale} />
              </section>
            </>
          )}
        </div>

        {viewingSale && (
          <SaleDetailsModal
            key={viewingSale.id}
            sale={viewingSale}
            onClose={() => setViewingSale(null)}
          />
        )}
      </main>
    </SellerLayout>
  )
}
