import { useCallback,useState, useRef } from "react"
import { MetricService } from "../../api/metrics/metric.api"
import type { 
    MetricResponseAdmin,
    MetricResponseTechnical,
    PaginationParams,
    ApiResponse
 } from "@/shared/types"

 const metricService = new MetricService()

// Hook personalizado para manejar métricas
export function useMetric(){
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)
    const [metricsAdmin, setMetricsAdmin] = useState<MetricResponseAdmin | null>(null)
    const [metricsTechnical, setMetricsTechnical] = useState<MetricResponseTechnical | null>(null)
    const mutationVersion = useRef<number>(0)
    const requestId = useRef<number>(0)

    // Método para obtener todas las métricas de administrador
    const getAllMetricsAdmin = useCallback(async (params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true)
            setError(null)
            const response: ApiResponse<MetricResponseAdmin> = await metricService.getAllMetricsAdmin(params)
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setMetricsAdmin(response.data || null)
        }
        catch{
            setError('Error al obtener las métricas de administrador')
        }
        finally {
            setLoading(false)
        }
    }, [])

    // Método para obtener todas las métricas de técnico
    const getAllMetricsTechnical = useCallback(async (teamId: number, params: PaginationParams = {page: 1, limit: 10}) => {
        const version = mutationVersion.current;
        const id = ++requestId.current;
        try{
            setLoading(true)
            setError(null)
            const response: ApiResponse<MetricResponseTechnical> = await metricService.getAllMetricsTechnical(teamId, params)
            // Si hubo una mutación o una petición más reciente, el resultado ya quedó obsoleto
            if (mutationVersion.current !== version || id !== requestId.current) return;
            setMetricsTechnical(response.data || null)
        }
        catch{
            setError('Error al obtener las métricas de técnico')
        }
        finally {
            setLoading(false)
        }
    }, [])

    return {
        loading,
        error,
        metricsAdmin,
        metricsTechnical,
        getAllMetricsAdmin,
        getAllMetricsTechnical
    }
}