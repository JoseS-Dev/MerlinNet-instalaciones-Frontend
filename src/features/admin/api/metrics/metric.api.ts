import { fetchWithToken } from "@/shared/lib/function";
import { buildQuery } from "@/shared/config/common";
import type { PaginationParams } from "@/shared/types"


// Servicio para consumir el modulo de métricas (el backend expone /metrics)
export class MetricService {
    async getAllMetricsAdmin(params?: PaginationParams) {
        return fetchWithToken(`/metrics${buildQuery(params)}`, {
            method: "GET"
        })
    }

    async getAllMetricsTechnical(teamId: number, params?: PaginationParams) {
        return fetchWithToken(`/metrics/team/${teamId}${buildQuery(params)}`, {
            method: "GET"
        })
    }

    async getAllMetricsSeller(sellerId: number, params?: PaginationParams) {
        return fetchWithToken(`/metrics/seller/${sellerId}${buildQuery(params)}`, {
            method: "GET"
        })
    }
}
