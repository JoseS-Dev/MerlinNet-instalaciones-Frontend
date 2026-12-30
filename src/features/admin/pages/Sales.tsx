import { useState } from "react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { SaleDetailsModal } from "@/features/seller/components/sales/SaleDetailsModal"
import { SalesSection } from "@/features/seller/components/sales/SalesSection"
import { useSaleList } from "@/features/seller/hooks/sale/useSaleList"
import type { Sale } from "@/shared/types"

/**
 * Vista general de ventas del administrador.
 *
 * Lista todas las ventas registradas por los vendedores en todos los periodos
 * (con búsqueda, filtro por estado y paginación). El administrador puede ver
 * el detalle, avanzar el estado o eliminar una venta, pero no editarla ni
 * crear nuevas desde aquí.
 */
export function AdminSales() {
  const list = useSaleList({ mode: "admin" })
  const [viewingSale, setViewingSale] = useState<Sale | null>(null)

  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <SalesSection
            title="Todas las Ventas"
            subtitle="Consulte las ventas registradas por todos los vendedores, revise el detalle de cada una y gestione su estado o eliminación"
            source={list}
            onView={setViewingSale}
            onDelete={list.handleDelete}
            showSeller
            searchPlaceholder="Buscar por cliente, plan o dirección…"
            searchLabel="Buscar ventas"
            ariaLabel="Listado general de ventas"
          />
        </div>

        {viewingSale && (
          <SaleDetailsModal
            key={viewingSale.id}
            sale={viewingSale}
            onClose={() => setViewingSale(null)}
          />
        )}
      </main>
    </AdminLayout>
  )
}
