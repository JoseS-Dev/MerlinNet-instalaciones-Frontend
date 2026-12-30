import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { SellerLayout } from "@/app/layouts/GeneralLayout"
import { useAuth } from "@/app/providers/AuthProvider"
import { SaleDetailsModal } from "@/features/seller/components/sales/SaleDetailsModal"
import { SalesSection } from "@/features/seller/components/sales/SalesSection"
import { useSaleList } from "@/features/seller/hooks/sale/useSaleList"
import type { Sale } from "@/shared/types"

export function SellerSales() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const sellerId = user?.id

  const list = useSaleList({ sellerId })
  const [viewingSale, setViewingSale] = useState<Sale | null>(null)

  return (
    <SellerLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <SalesSection
            title="Mis Ventas"
            subtitle="Consulte las ventas que ha registrado, filtre por estado y revise el detalle de cada una"
            source={list}
            onView={setViewingSale}
            onEdit={(sale) => navigate(`/seller/ventas/editar/${sale.id}`)}
            searchPlaceholder="Buscar por plan o dirección…"
            searchLabel="Buscar ventas"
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
    </SellerLayout>
  )
}
