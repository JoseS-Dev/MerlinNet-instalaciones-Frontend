import { fetchWithToken } from "@/shared/lib/function";
import type { PaginationParams } from "@/shared/types"


// Servicio para consumir el modulo de métricas (el backend expone /metrics)
export class MetricService {
    async getAllMetricsAdmin(params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.month) queryParams.append("month", params.month.toString())
        if(params?.year) queryParams.append("year", params.year.toString())
        
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/metrics${queryString}`, {
            method: "GET"
        });
        return response
    }

    async getAllMetricsTechnical(teamId: number, params?: PaginationParams) {
        const queryParams = new URLSearchParams()
        if(params?.month) queryParams.append("month", params.month.toString())
        if(params?.year) queryParams.append("year", params.year.toString())
        
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : ""
        const response = await fetchWithToken(`/metrics/team/${teamId}${queryString}`, {
            method: "GET"
        });
        return response
    }
}