import { fetchWithToken } from "@/shared/lib/function";
import { createCrudService } from "@/shared/lib/factory";
import { buildQuery } from "@/shared/config/common";
import type { SaleStatus } from "@/shared/config/enum";
import type {
    Sale,
    ApiResponse,
    SalePaginationParams
} from "@/shared/types"

// Servicio para consumir el modulo de ventas
const crud = createCrudService<Sale, FormData, FormData, SalePaginationParams>("/sale")

export class SaleService {
    // Método para crear una nueva venta
    createSale(data: FormData) {
        return crud.create(data)
    }

    // Método para obtener todas las ventas
    getAllSales(params?: SalePaginationParams, signal?: AbortSignal) {
        return crud.getAll(params, signal)
    }

    // Método para obtener todas las ventas de un vendedor por su ID
    getAllSalesBySellerId(
        sellerId: number,
        params?: SalePaginationParams,
        signal?: AbortSignal,
    ): Promise<ApiResponse<Sale[]>> {
        return fetchWithToken(`/sale/seller/${sellerId}${buildQuery(params)}`, {
            method: "GET",
            signal,
        })
    }

    // Método para obtener las ventas que se pueden vincular a una instalación.
    // Lo usan el administrador y el técnico: devuelve el cliente y la
    // dirección de cada venta para reutilizarlos en el asistente.
    getSalesForInstallation(
        params?: SalePaginationParams,
        signal?: AbortSignal,
    ): Promise<ApiResponse<Sale[]>> {
        return fetchWithToken(`/sale/link${buildQuery(params)}`, {
            method: "GET",
            signal,
        })
    }

    // Método para obtener una venta por su ID
    getSaleById(id: number, signal?: AbortSignal) {
        return crud.getById(id, signal)
    }

    // Método para actualizar una venta existente
    updateSale(id: number, data: FormData) {
        return crud.update(id, data)
    }

    // Método para cambiar el estado de una venta respetando las transiciones
    changeSaleStatus(id: number, status: SaleStatus): Promise<ApiResponse<Sale>> {
        return fetchWithToken(`/sale/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        })
    }

    // Método para eliminar una venta
    deleteSale(id: number) {
        return crud.remove(id)
    }
}