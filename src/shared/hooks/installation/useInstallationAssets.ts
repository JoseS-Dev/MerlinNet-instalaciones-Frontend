import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/app/providers/AuthProvider"
import { InstallationService } from "@/features/technical/api/installations/installation/installation.api"
import { TechnicalDataService } from "@/features/technical/api/installations/technical-data/technical-data.api"
import { UserRole } from "@/shared/config/enum"
import { resolveApiAssetUrl } from "@/shared/lib/function"
import { getQueryErrorMessage } from "@/shared/lib/query"
import type { Installation } from "@/shared/types"

const installationService = new InstallationService()
const technicalDataService = new TechnicalDataService()

// Las URLs firmadas caducan (5 minutos por defecto en el backend): se piden
// con margen para que el navegador no las encuentre vencidas.
const ASSET_URL_STALE_TIME = 4 * 60_000

// Una URL absoluta guardada en la base de datos se usa tal cual (datos previos
// a S3, que ya apuntaban a un servidor público).
function isAbsoluteUrl(value: string) {
  return /^https?:\/\//i.test(value)
}

export interface InstallationAssets {
  identificationUrl: string | null
  identificationLoading: boolean
  identificationError: string | null
  napUrls: Array<string | null>
  napLoading: boolean
  napError: string | null
  napMissing: number
  loading: boolean
}

interface UseInstallationAssetsOptions {
  enabled?: boolean
}

/**
 * Resuelve las URLs de los archivos de una instalación (cédula y fotos de la
 * NAP). El backend puede guardarlos en disco o en S3: en S3 devuelve URLs
 * firmadas de corta duración y en disco la ruta pública del servidor.
 */
export function useInstallationAssets(
  installation?: Installation | null,
  { enabled = true }: UseInstallationAssetsOptions = {},
): InstallationAssets {
  const { user } = useAuth()
  const isAdmin = user?.role === UserRole.Administrador

  const installationId = installation?.id
  const technicalDataId = installation?.technicalData?.id
  const napKeys = useMemo(
    () => installation?.technicalData?.urlsArchives ?? [],
    [installation?.technicalData?.urlsArchives],
  )
  const identificationKey = installation?.client?.urlIdentificationClient?.trim() ?? ""
  const hasIdentification = Boolean(identificationKey)
  const directIdentificationUrl = isAbsoluteUrl(identificationKey)
    ? identificationKey
    : null

  const identificationQuery = useQuery({
    queryKey: ["installations", "assets", "identification", installationId],
    queryFn: async () => {
      const response = await installationService.getIdentificationUrl(
        installationId as number,
      )

      return response?.data?.url
        ? resolveApiAssetUrl(response.data.url)
        : null
    },
    enabled:
      enabled &&
      Boolean(installationId) &&
      hasIdentification &&
      !directIdentificationUrl,
    staleTime: ASSET_URL_STALE_TIME,
  })

  const napQuery = useQuery<Array<string | null>>({
    queryKey: [
      "installations",
      "assets",
      "naps",
      installationId,
      technicalDataId,
      isAdmin,
    ],
    queryFn: async () => {
      const results = await Promise.allSettled(
        napKeys.map((key, index) => {
          const cleanKey = key?.trim() ?? ""

          // Los datos antiguos ya guardaban una URL absoluta
          if (isAbsoluteUrl(cleanKey)) return Promise.resolve(cleanKey)

          return isAdmin
            ? installationService.getNapFileUrl(installationId as number, index)
            : technicalDataService.getArchiveUrl(technicalDataId as number, index)
        }),
      )

      return results.map((result) => {
        if (result.status === "rejected") return null

        const value = result.value as
          | string
          | { data?: { url?: string } }
          | undefined

        if (typeof value === "string") return value

        return value?.data?.url ? resolveApiAssetUrl(value.data.url) : null
      })
    },
    enabled:
      enabled &&
      Boolean(installationId) &&
      napKeys.length > 0 &&
      (isAdmin || Boolean(technicalDataId)),
    staleTime: ASSET_URL_STALE_TIME,
  })

  const emptyNapUrls = useMemo(
    () => napKeys.map(() => null as string | null),
    [napKeys],
  )

  const napUrls = napQuery.data ?? emptyNapUrls
  const identificationLoading =
    enabled &&
    Boolean(installationId) &&
    hasIdentification &&
    !directIdentificationUrl &&
    identificationQuery.isPending
  const napLoading =
    enabled && Boolean(installationId) && napKeys.length > 0 && napQuery.isPending

  return {
    identificationUrl: directIdentificationUrl ?? identificationQuery.data ?? null,
    identificationLoading,
    identificationError: identificationQuery.error
      ? getQueryErrorMessage(
          identificationQuery.error,
          "No se pudo obtener la foto de identificación",
        )
      : null,
    napUrls,
    napLoading,
    napError: napQuery.error
      ? getQueryErrorMessage(
          napQuery.error,
          "No se pudieron obtener las fotos de la NAP",
        )
      : null,
    napMissing: napUrls.filter((url) => !url).length,
    loading: identificationLoading || napLoading,
  }
}
