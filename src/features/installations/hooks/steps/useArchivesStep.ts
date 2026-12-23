import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { Installation } from "@/shared/types"
import type { NapPhoto, SelectedMaterial } from "@/shared/lib/installations"
import { initialMaterials, initialNapPhotos } from "@/shared/lib/installations"
import { MAX_NAP_PHOTOS, MAX_PHOTO_BYTES } from "@/shared/config/constant"

interface ArchivesStepOptions {
  /** Instalación existente. Cuando se envía, el asistente trabaja en modo edición. */
  installation?: Installation | null
  /** URLs ya resueltas de las fotos guardadas, en el orden de `urlsArchives`. */
  napUrls?: Array<string | null>
}

/** Estado del paso 4: fotos de la NAP y materiales utilizados. */
export function useArchivesStep({
  installation,
  napUrls,
}: ArchivesStepOptions = {}) {
  // Fotos de la NAP y materiales usados (paso 4)
  const [photos, setPhotos] = useState<NapPhoto[]>(() =>
    initialNapPhotos(installation, napUrls),
  )
  const [napPhotoError, setNapPhotoError] = useState<string | null>(null)
  const [materialsUsed, setMaterialsUsed] = useState<SelectedMaterial[]>(() =>
    initialMaterials(installation),
  )
  // Última lista de fotos de la NAP, para revocar sus URLs al desmontar
  const napPhotosRef = useRef<NapPhoto[]>([])

  // Las fotos ya guardadas usan la URL que resuelve el backend (firmada en S3
  // o pública en disco), así que se derivan en vez de guardarse en el estado
  const napPhotos = useMemo(
    () =>
      photos.map((photo) => {
        if (photo.file || photo.sourceIndex === undefined) return photo

        const resolved = napUrls?.[photo.sourceIndex]
        if (!resolved || resolved === photo.previewUrl) return photo

        return { ...photo, previewUrl: resolved }
      }),
    [photos, napUrls],
  )

  // Mantiene la referencia y libera las URLs de la NAP al desmontar
  useEffect(() => {
    napPhotosRef.current = napPhotos
  }, [napPhotos])

  useEffect(() => {
    return () => {
      napPhotosRef.current.forEach((photo) => {
        if (photo.file) URL.revokeObjectURL(photo.previewUrl)
      })
    }
  }, [])

  // Agrega fotos de la NAP validando tipo, tamaño y el máximo del backend
  const addNapPhotos = useCallback(
    (files: File[]) => {
      const available = MAX_NAP_PHOTOS - napPhotos.length

      if (available <= 0) {
        setNapPhotoError(`Puedes subir hasta ${MAX_NAP_PHOTOS} fotos de la NAP`)
        return
      }

      const accepted: File[] = []
      let error: string | null = null

      for (const file of files) {
        if (accepted.length >= available) {
          error = `Puedes subir hasta ${MAX_NAP_PHOTOS} fotos de la NAP`
          break
        }

        if (!file.type.startsWith("image/")) {
          error = "Solo se aceptan imágenes (JPG, PNG o WEBP)"
          continue
        }

        if (file.size > MAX_PHOTO_BYTES) {
          error = "Cada imagen no puede superar los 10 MB"
          continue
        }

        accepted.push(file)
      }

      setNapPhotoError(error)

      if (accepted.length > 0) {
        setPhotos((current) => [
          ...current,
          ...accepted.map((file) => ({
            file,
            previewUrl: URL.createObjectURL(file),
            name: file.name,
          })),
        ])
      }
    },
    [napPhotos],
  )

  const removeNapPhoto = useCallback((index: number) => {
    setPhotos((current) => {
      const target = current[index]
      // Solo las fotos nuevas tienen una URL de objeto que liberar
      if (target?.file) URL.revokeObjectURL(target.previewUrl)

      return current.filter((_, position) => position !== index)
    })
    setNapPhotoError(null)
  }, [])

  // Suma la cantidad si el material ya estaba en la lista
  const addMaterial = useCallback((material: SelectedMaterial) => {
    setMaterialsUsed((current) => {
      const exists = current.some((item) => item.materialId === material.materialId)

      if (!exists) return [...current, material]

      return current.map((item) =>
        item.materialId === material.materialId
          ? { ...item, quantity: Number((item.quantity + material.quantity).toFixed(2)) }
          : item,
      )
    })
  }, [])

  const removeMaterial = useCallback((materialId: number) => {
    setMaterialsUsed((current) =>
      current.filter((item) => item.materialId !== materialId),
    )
  }, [])

  return {
    napPhotos,
    napPhotoError,
    addNapPhotos,
    removeNapPhoto,
    materialsUsed,
    addMaterial,
    removeMaterial,
  }
}
